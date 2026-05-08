import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface SkillFormProps {
  skill?: {
    id: string;
    name: string;
    level: number;
    color: string;
    display_order: number | null;
  } | null;
  onClose: () => void;
  onSave: () => void;
}

const colorOptions = [
  { label: "Orange to Red", value: "from-orange-500 to-red-500" },
  { label: "Blue to Indigo", value: "from-blue-500 to-indigo-500" },
  { label: "Yellow to Orange", value: "from-yellow-400 to-orange-500" },
  { label: "Cyan to Blue", value: "from-cyan-400 to-blue-500" },
  { label: "Gray to Dark", value: "from-gray-600 to-gray-800" },
  { label: "Teal to Cyan", value: "from-teal-400 to-cyan-500" },
  { label: "Pink to Purple", value: "from-pink-500 to-purple-500" },
  { label: "Green to Emerald", value: "from-green-500 to-emerald-500" },
  { label: "Primary to Accent", value: "from-primary to-accent" },
];

export default function SkillForm({ skill, onClose, onSave }: SkillFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: skill?.name || "",
    level: skill?.level || 80,
    color: skill?.color || "from-primary to-accent",
    display_order: skill?.display_order || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      name: formData.name,
      level: Math.min(100, Math.max(0, formData.level)),
      color: formData.color,
      display_order: formData.display_order,
    };

    if (skill?.id) {
      const { error } = await supabase
        .from("skills")
        .update(payload)
        .eq("id", skill.id);

      if (error) {
        toast({ title: "Update failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Skill updated successfully" });
        onSave();
      }
    } else {
      const { error } = await supabase.from("skills").insert(payload);

      if (error) {
        toast({ title: "Create failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Skill created successfully" });
        onSave();
      }
    }

    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card rounded-2xl w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-border flex justify-between items-center">
          <h2 className="text-xl font-serif font-bold">
            {skill ? "Edit Skill" : "Add New Skill"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Skill Name *</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="e.g., React, Python, Figma"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Level (0-100) *</label>
            <div className="flex items-center gap-4">
              <Input
                type="number"
                min={0}
                max={100}
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) || 0 })}
                required
                className="w-24"
              />
              <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${formData.color}`}
                  style={{ width: `${formData.level}%` }}
                />
              </div>
              <span className="text-sm text-muted-foreground w-12">{formData.level}%</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Color Gradient</label>
            <select
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
            >
              {colorOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Display Order</label>
            <Input
              type="number"
              value={formData.display_order}
              onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
              placeholder="0"
            />
          </div>

          <div className="flex gap-4 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="gradient" className="flex-1" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {skill ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
