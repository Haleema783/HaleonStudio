import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Mail, Trash2, Eye, Reply, X, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  admin_response: string | null;
  responded_at: string | null;
  created_at: string;
}

export default function ContactMessagesTab() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setMessages(data);
    }
    setLoading(false);
  };

  const handleMarkAsRead = async (id: string) => {
    const { error } = await supabase
      .from("contact_messages")
      .update({ status: "read" })
      .eq("id", id);

    if (!error) {
      fetchMessages();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (!error) {
      toast({ title: "Message deleted" });
      fetchMessages();
      if (selectedMessage?.id === id) setSelectedMessage(null);
    }
  };

  const handleSendReply = async () => {
    if (!selectedMessage || !replyText.trim()) return;
    setSending(true);

    // Open email client with pre-filled content
    const subject = `Re: ${selectedMessage.subject}`;
    const body = replyText;
    const mailtoLink = `mailto:${selectedMessage.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, "_blank");

    // Save response to database
    const { error } = await supabase
      .from("contact_messages")
      .update({
        status: "replied",
        admin_response: replyText,
        responded_at: new Date().toISOString(),
      })
      .eq("id", selectedMessage.id);

    if (!error) {
      toast({ title: "Reply prepared!", description: "Email client opened with your response." });
      setReplyText("");
      fetchMessages();
      setSelectedMessage(null);
    }
    setSending(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "unread":
        return <Badge variant="destructive">Unread</Badge>;
      case "read":
        return <Badge variant="secondary">Read</Badge>;
      case "replied":
        return <Badge className="bg-green-600">Replied</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-serif font-bold">Contact Messages</h1>
        <div className="flex gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Mail className="w-4 h-4" />
            {messages.filter((m) => m.status === "unread").length} unread
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Messages List */}
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="bg-card rounded-xl p-8 text-center text-muted-foreground">
              No messages yet.
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`bg-card rounded-xl p-4 shadow-md cursor-pointer transition-colors ${
                  selectedMessage?.id === msg.id
                    ? "ring-2 ring-primary"
                    : "hover:bg-muted/50"
                } ${msg.status === "unread" ? "border-l-4 border-primary" : ""}`}
                onClick={() => {
                  setSelectedMessage(msg);
                  if (msg.status === "unread") handleMarkAsRead(msg.id);
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{msg.name}</h3>
                      {getStatusBadge(msg.status)}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{msg.subject}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(msg.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(msg.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Message Detail */}
        {selectedMessage ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-card rounded-xl shadow-md overflow-hidden"
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold">{selectedMessage.subject}</h3>
              <Button variant="ghost" size="icon" onClick={() => setSelectedMessage(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">From: </span>
                  <span className="font-medium">{selectedMessage.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Email: </span>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {selectedMessage.email}
                  </a>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                {new Date(selectedMessage.created_at).toLocaleString()}
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>

              {selectedMessage.admin_response && (
                <div className="bg-primary/10 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Your Response</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">{selectedMessage.admin_response}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Sent: {new Date(selectedMessage.responded_at!).toLocaleString()}
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <Textarea
                  placeholder="Write your reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  rows={4}
                />
                <Button
                  variant="gradient"
                  className="w-full"
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sending}
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Reply className="w-4 h-4 mr-2" />
                  )}
                  Open Email Client to Reply
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-card rounded-xl p-8 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a message to view details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
