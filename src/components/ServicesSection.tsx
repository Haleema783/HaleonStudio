import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Code2,
  ShoppingCart,
  Palette,
  Layout,
  RefreshCw,
  LayoutDashboard,
  Wrench,
  Smartphone,
  Search,
  Globe,
  Shield,
  Zap,
  Database,
  Monitor,
  Settings,
  Users,
  LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  display_order: number | null;
}

const iconMap: Record<string, LucideIcon> = {
  Code2,
  ShoppingCart,
  Palette,
  Layout,
  RefreshCw,
  LayoutDashboard,
  Wrench,
  Smartphone,
  Search,
  Globe,
  Shield,
  Zap,
  Database,
  Monitor,
  Settings,
  Users,
};

const defaultMainServices = [
  { icon: "Code2", title: "Custom Website Development", description: "Tailored websites built from scratch to match your unique brand and requirements." },
  { icon: "ShoppingCart", title: "E-Commerce Store Development", description: "Full-featured online stores with secure checkout and inventory management." },
  { icon: "Palette", title: "Portfolio Website Creation", description: "Stunning portfolios that showcase your work and attract potential clients." },
  { icon: "Layout", title: "Landing Page Design", description: "High-converting landing pages designed to capture leads and drive sales." },
  { icon: "RefreshCw", title: "Website Redesign", description: "Transform your outdated website into a modern, high-performing site." },
  { icon: "LayoutDashboard", title: "Admin Dashboards", description: "Powerful admin panels to manage your website content and users efficiently." },
];

const defaultFreeServices = [
  { icon: "Wrench", title: "8 Months Free Maintenance", description: "Free bug fixes and updates for 8 months after launch." },
  { icon: "Smartphone", title: "Fully Mobile Responsive", description: "Your website will look perfect on all devices and screen sizes." },
  { icon: "Search", title: "Basic SEO Optimization", description: "On-page SEO setup to help your site rank better in search engines." },
  { icon: "Globe", title: "Domain Setup Support", description: "Help connecting your domain name to your new website." },
  { icon: "Shield", title: "SSL Certificate Setup", description: "Adds HTTPS security lock, protecting data and building visitor trust." },
];

export default function ServicesSection() {
  const [mainServices, setMainServices] = useState<Service[]>([]);
  const [freeServices, setFreeServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("display_order");

      if (!error && data && data.length > 0) {
        setMainServices(data.filter((s) => s.category === "main"));
        setFreeServices(data.filter((s) => s.category === "free"));
      } else {
        // Use defaults if no data
        setMainServices(defaultMainServices.map((s, i) => ({ ...s, id: `default-main-${i}`, category: "main", display_order: i })));
        setFreeServices(defaultFreeServices.map((s, i) => ({ ...s, id: `default-free-${i}`, category: "free", display_order: i })));
      }
      setLoading(false);
    };

    fetchServices();
  }, []);

  const getIcon = (iconName: string) => {
    return iconMap[iconName] || Code2;
  };

  if (loading) {
    return (
      <section id="services" className="section-padding bg-muted/30">
        <div className="container-custom">
          <div className="text-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="services" className="section-padding bg-muted/30">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            What I Offer
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            My <span className="gradient-text">Services</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional web development services tailored to bring your vision to life.
          </p>
        </motion.div>

        {/* Main Services */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {mainServices.map((service, index) => {
            const IconComponent = getIcon(service.icon);
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="group"
              >
                <div className="bg-card rounded-2xl p-6 h-full shadow-md card-hover relative overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-1 gradient-bg opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <div className="w-14 h-14 rounded-xl gradient-bg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <IconComponent className="w-7 h-7 text-primary-foreground" />
                  </div>
                  
                  <h3 className="text-xl font-serif font-bold mb-2">{service.title}</h3>
                  <p className="text-muted-foreground text-sm">{service.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Free Services */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <h3 className="text-2xl md:text-3xl font-serif font-bold">
            Free <span className="gradient-text">Included Services</span>
          </h3>
          <p className="text-muted-foreground mt-2">Every project comes with these valuable extras at no additional cost</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {freeServices.map((service, index) => {
            const IconComponent = getIcon(service.icon);
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
                className="bg-card rounded-xl p-4 text-center shadow-md card-hover border border-primary/20"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <IconComponent className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold text-sm mb-1">{service.title}</h4>
                <p className="text-xs text-muted-foreground">{service.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
