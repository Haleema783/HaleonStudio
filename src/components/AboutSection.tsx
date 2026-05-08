import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Download, Briefcase, FolderKanban, Code2 } from "lucide-react";
import { Button } from "./ui/button";
import { supabase } from "@/integrations/supabase/client";

const infoCards = [
  {
    icon: Briefcase,
    title: "Experience",
    value: "1+ Years",
  },
  {
    icon: FolderKanban,
    title: "Projects Completed",
    value: "6+",
  },
  {
    icon: Code2,
    title: "Role",
    value: "Web Developer",
  },
];

const defaultAboutText = `I'm Haleema, a self-taught Web Developer specializing in modern frontend development. I create clean, fast, and responsive websites with real project experience including e-commerce stores, portfolio designs, school websites, and more.

I love turning ideas into beautiful digital products. My passion lies in crafting user experiences that are not only visually stunning but also highly functional and accessible.`;

export default function AboutSection() {
  const [aboutText, setAboutText] = useState(defaultAboutText);

  useEffect(() => {
    const fetchContent = async () => {
      const { data, error } = await supabase
        .from("site_content")
        .select("*");

      if (!error && data) {
        data.forEach((item) => {
          const c = item.content as Record<string, string>;
          if (item.id === "about") {
            if (c.text) setAboutText(c.text);
          }
        });
      }
    };

    fetchContent();
  }, []);

  // Split text into paragraphs
  const paragraphs = aboutText.split("\n\n").filter((p) => p.trim());

  return (
    <section id="about" className="section-padding bg-muted/30">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Get to know me
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            About <span className="gradient-text">Me</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Image/Visual */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative aspect-square max-w-md mx-auto">
              {/* Background decoration */}
              <div className="absolute inset-0 rounded-3xl gradient-bg opacity-10 rotate-6" />
              <div className="absolute inset-0 rounded-3xl bg-card shadow-xl -rotate-3" />
              
              {/* Main content */}
              <div className="relative rounded-3xl bg-card shadow-lg p-8 flex items-center justify-center h-full">
                <div className="text-center">
                  <h3 className="text-2xl font-serif font-bold mb-2">Haleema</h3>
                  <p className="text-muted-foreground mb-6">Full Stack Web Developer</p>
                  
                  {/* Tech stack badges */}
                  <div className="flex flex-wrap justify-center gap-2">
                    {["React", "Next.js", "Tailwind", "TypeScript"].map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right side - Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-lg text-muted-foreground leading-relaxed mb-8">
                {paragraph}
              </p>
            ))}

            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {infoCards.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-card rounded-2xl p-4 text-center shadow-md card-hover"
                >
                  <div className="w-12 h-12 mx-auto rounded-xl gradient-bg flex items-center justify-center mb-3">
                    <card.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div className="text-xl font-bold">{card.value}</div>
                  <div className="text-xs text-muted-foreground">{card.title}</div>
                </motion.div>
              ))}
            </div>

            <Button variant="gradient" size="lg">
              <Download className="mr-2 h-5 w-5" />
              Download CV
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
