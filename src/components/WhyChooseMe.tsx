import { motion } from "framer-motion";
import {
  Sparkles,
  Zap,
  Smartphone,
  Wrench,
  MessageSquare,
  DollarSign,
  Shield,
  Search,
  Clock,
  Code,
} from "lucide-react";

const reasons = [
  { icon: Sparkles, text: "Professional, modern designs" },
  { icon: Zap, text: "Fast loading websites" },
  { icon: Smartphone, text: "100% mobile responsive" },
  { icon: Wrench, text: "8 months free maintenance" },
  { icon: MessageSquare, text: "Strong communication" },
  { icon: DollarSign, text: "Affordable pricing" },
  { icon: Shield, text: "Secure websites with SSL" },
  { icon: Search, text: "SEO-friendly structure" },
  { icon: Clock, text: "On-time delivery" },
  { icon: Code, text: "Clean and scalable code" },
];

export default function WhyChooseMe() {
  return (
    <section className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Why Me
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            Why Choose <span className="gradient-text">Me</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Here's what sets me apart and why clients trust me with their web development needs.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {reasons.map((reason, index) => (
            <motion.div
              key={reason.text}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              className="group"
            >
              <div className="bg-card rounded-xl p-4 text-center h-full shadow-md card-hover flex flex-col items-center">
                <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <reason.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <p className="font-medium text-sm">{reason.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
