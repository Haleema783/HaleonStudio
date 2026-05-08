import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Zod schema for input validation
const contactSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be less than 100 characters"),
  email: z.string()
    .trim()
    .email("Invalid email format")
    .max(255, "Email must be less than 255 characters"),
  subject: z.string()
    .trim()
    .min(1, "Subject is required")
    .max(200, "Subject must be less than 200 characters"),
  message: z.string()
    .trim()
    .min(1, "Message is required")
    .max(2000, "Message must be less than 2000 characters"),
});

type ContactNotificationRequest = z.infer<typeof contactSchema>;

interface NotificationSettings {
  admin_email: string;
  send_auto_reply: boolean;
  notifications_enabled: boolean;
}

// HTML escape function to prevent XSS/injection attacks
function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, (char) => htmlEscapes[char]);
}

// Extract client IP from request headers
function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") || 
         req.headers.get("cf-connecting-ip") || 
         "unknown";
}

// Rate limiting configuration
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

async function checkRateLimit(ip: string): Promise<{ allowed: boolean; remaining: number }> {
  const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
  
  const { count, error } = await supabase
    .from("contact_rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("ip_address", ip)
    .gte("created_at", windowStart);

  if (error) {
    console.error("Rate limit check error:", error);
    // Allow request on error to prevent blocking legitimate users
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS };
  }
  
  const requestCount = count || 0;
  
  return {
    allowed: requestCount < RATE_LIMIT_MAX_REQUESTS,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - requestCount),
  };
}

async function recordSubmission(ip: string): Promise<void> {
  const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
  const { error } = await supabase
    .from("contact_rate_limits")
    .insert({ ip_address: ip });
  
  if (error) {
    console.error("Failed to record submission:", error);
  }
}

async function getNotificationSettings(): Promise<NotificationSettings> {
  const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
  
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("id", "notifications")
    .maybeSingle();

  if (error || !data?.content) {
    return {
      admin_email: "haliimaakhan@gmail.com",
      send_auto_reply: true,
      notifications_enabled: true,
    };
  }

  const c = data.content as Record<string, unknown>;
  return {
    admin_email: (c.admin_email as string) || "haliimaakhan@gmail.com",
    send_auto_reply: c.send_auto_reply !== false,
    notifications_enabled: c.notifications_enabled !== false,
  };
}

async function sendEmail(to: string[], subject: string, html: string, replyTo?: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to,
      subject,
      html,
      reply_to: replyTo,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Resend API error: ${error}`);
  }

  return response.json();
}

const handler = async (req: Request): Promise<Response> => {
  console.log("Received contact notification request");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Step 1: Extract client IP
    const clientIp = getClientIp(req);
    console.log(`Client IP: ${clientIp}`);

    // Step 2: Check rate limit
    const rateLimitResult = await checkRateLimit(clientIp);
    if (!rateLimitResult.allowed) {
      console.log(`Rate limit exceeded for IP: ${clientIp}`);
      return new Response(
        JSON.stringify({ 
          error: "Too many requests. Please try again later.",
          retryAfter: "1 hour"
        }),
        { 
          status: 429, 
          headers: { 
            "Content-Type": "application/json", 
            "Retry-After": "3600",
            ...corsHeaders 
          } 
        }
      );
    }

    // Step 3: Parse and validate input with Zod
    const rawBody = await req.json();
    const validationResult = contactSchema.safeParse(rawBody);
    
    if (!validationResult.success) {
      const errors = validationResult.error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }));
      console.log("Validation failed:", errors);
      return new Response(
        JSON.stringify({ error: "Validation failed", details: errors }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { name, email, subject, message } = validationResult.data;
    console.log(`Processing contact from: ${name} (${email})`);

    // Step 4: Escape HTML in all user inputs
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message);

    // Step 5: Record submission for rate limiting
    await recordSubmission(clientIp);

    const settings = await getNotificationSettings();
    console.log("Notification settings:", settings);

    if (!settings.notifications_enabled) {
      console.log("Notifications disabled, skipping email send");
      return new Response(
        JSON.stringify({ success: true, message: "Notifications disabled" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    let adminEmail = null;
    let autoReply = null;

    // Send notification to admin (using escaped values)
    adminEmail = await sendEmail(
      [settings.admin_email],
      `New Contact: ${safeSubject}`,
      `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #3B82F6; border-bottom: 2px solid #3B82F6; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>From:</strong> ${safeName}</p>
            <p style="margin: 10px 0;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
            <p style="margin: 10px 0;"><strong>Subject:</strong> ${safeSubject}</p>
          </div>
          
          <div style="background: #fff; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <h3 style="margin-top: 0; color: #333;">Message:</h3>
            <p style="white-space: pre-wrap; color: #555;">${safeMessage}</p>
          </div>
          
          <p style="margin-top: 20px; color: #888; font-size: 12px;">
            Reply directly to this email or click the email link above to respond.
          </p>
        </div>
      `,
      email // Original email for reply-to (not displayed in HTML)
    );
    console.log("Admin notification sent:", adminEmail);

    // Send auto-reply if enabled (using escaped values)
    if (settings.send_auto_reply) {
      autoReply = await sendEmail(
        [email],
        "Thank you for reaching out!",
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #3B82F6;">Thank you for contacting me, ${safeName}!</h2>
            
            <p style="color: #555; line-height: 1.6;">
              I've received your message and will get back to you as soon as possible, 
              typically within 24-48 hours.
            </p>
            
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0; color: #666; font-size: 14px;">
                <strong>Your message:</strong><br>
                ${safeSubject}
              </p>
            </div>
            
            <p style="color: #555; line-height: 1.6;">
              In the meantime, feel free to check out my portfolio and recent projects.
            </p>
            
            <p style="color: #555; margin-top: 30px;">
              Best regards,<br>
              <strong>Haleema Khan</strong><br>
              Full Stack Web Developer
            </p>
          </div>
        `
      );
      console.log("Auto-reply sent:", autoReply);
    }

    return new Response(
      JSON.stringify({ success: true, adminEmail, autoReply }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error sending notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
