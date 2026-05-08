import { useState } from "react";
import { motion } from "framer-motion";
import { X, Upload, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ProjectFormProps {
  project?: {
    id: string;
    title: string;
    short_description: string;
    full_description: string | null;
    features: string[] | null;
    technologies: string[] | null;
    image_url: string | null;
    screenshots: string[] | null;
    live_url: string | null;
    github_url: string | null;
    status: string | null;
    display_order: number | null;
  } | null;
  onClose: () => void;
  onSave: () => void;
}

export default function ProjectForm({ project, onClose, onSave }: ProjectFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);
  
  const [formData, setFormData] = useState({
    title: project?.title || "",
    short_description: project?.short_description || "",
    full_description: project?.full_description || "",
    features: project?.features || [""],
    technologies: project?.technologies || [""],
    image_url: project?.image_url || "",
    screenshots: project?.screenshots || [],
    live_url: project?.live_url || "",
    github_url: project?.github_url || "",
    status: project?.status || "draft",
    display_order: project?.display_order || 0,
  });

  const handleImageUpload = async (file: File, type: "main" | "screenshot") => {
    if (type === "main") setUploadingMain(true);
    else setUploadingScreenshot(true);

    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `projects/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("project-images")
      .upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      if (type === "main") setUploadingMain(false);
      else setUploadingScreenshot(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("project-images")
      .getPublicUrl(filePath);

    if (type === "main") {
      setFormData((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      setUploadingMain(false);
    } else {
      setFormData((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, urlData.publicUrl],
      }));
      setUploadingScreenshot(false);
    }

    toast({ title: "Image uploaded successfully" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      title: formData.title,
      short_description: formData.short_description,
      full_description: formData.full_description || null,
      features: formData.features.filter((f) => f.trim() !== ""),
      technologies: formData.technologies.filter((t) => t.trim() !== ""),
      image_url: formData.image_url || null,
      screenshots: formData.screenshots,
      live_url: formData.live_url || null,
      github_url: formData.github_url || null,
      status: formData.status,
      display_order: formData.display_order,
    };

    if (project?.id) {
      const { error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", project.id);

      if (error) {
        toast({ title: "Update failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Project updated successfully" });
        onSave();
      }
    } else {
      const { error } = await supabase.from("projects").insert(payload);

      if (error) {
        toast({ title: "Create failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Project created successfully" });
        onSave();
      }
    }

    setLoading(false);
  };

  const addFeature = () => {
    setFormData((prev) => ({ ...prev, features: [...prev.features, ""] }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const updateFeature = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((f, i) => (i === index ? value : f)),
    }));
  };

  const addTechnology = () => {
    setFormData((prev) => ({ ...prev, technologies: [...prev.technologies, ""] }));
  };

  const removeTechnology = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((_, i) => i !== index),
    }));
  };

  const updateTechnology = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      technologies: prev.technologies.map((t, i) => (i === index ? value : t)),
    }));
  };

  const removeScreenshot = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index),
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-card border-b border-border p-6 flex justify-between items-center z-10">
          <h2 className="text-2xl font-serif font-bold">
            {project ? "Edit Project" : "Add New Project"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Title *</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                placeholder="Project title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Short Description *</label>
              <Textarea
                value={formData.short_description}
                onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                required
                rows={2}
                placeholder="Brief description for the project card"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Full Description</label>
              <Textarea
                value={formData.full_description}
                onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
                rows={4}
                placeholder="Detailed description for the project page"
              />
            </div>
          </div>

          {/* Main Image */}
          <div>
            <label className="block text-sm font-medium mb-2">Main Image</label>
            {formData.image_url ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden bg-muted">
                <img
                  src={formData.image_url}
                  alt="Project"
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={() => setFormData({ ...formData, image_url: "" })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                {uploadingMain ? (
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">Click to upload</span>
                  </>
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file, "main");
                  }}
                />
              </label>
            )}
          </div>

          {/* Screenshots */}
          <div>
            <label className="block text-sm font-medium mb-2">Screenshots</label>
            <div className="grid grid-cols-3 gap-4">
              {formData.screenshots.map((url, index) => (
                <div key={index} className="relative h-24 rounded-lg overflow-hidden bg-muted">
                  <img src={url} alt={`Screenshot ${index + 1}`} className="w-full h-full object-cover" />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 w-6 h-6"
                    onClick={() => removeScreenshot(index)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors">
                {uploadingScreenshot ? (
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                ) : (
                  <Plus className="w-6 h-6 text-muted-foreground" />
                )}
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(file, "screenshot");
                  }}
                />
              </label>
            </div>
          </div>

          {/* Features */}
          <div>
            <label className="block text-sm font-medium mb-2">Features</label>
            <div className="space-y-2">
              {formData.features.map((feature, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    placeholder="Feature description"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFeature(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addFeature}>
                <Plus className="w-4 h-4 mr-2" />
                Add Feature
              </Button>
            </div>
          </div>

          {/* Technologies */}
          <div>
            <label className="block text-sm font-medium mb-2">Technologies</label>
            <div className="space-y-2">
              {formData.technologies.map((tech, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={tech}
                    onChange={(e) => updateTechnology(index, e.target.value)}
                    placeholder="Technology name"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTechnology(index)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addTechnology}>
                <Plus className="w-4 h-4 mr-2" />
                Add Technology
              </Button>
            </div>
          </div>

          {/* Links */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Live URL</label>
              <Input
                type="url"
                value={formData.live_url}
                onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">GitHub URL</label>
              <Input
                type="url"
                value={formData.github_url}
                onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          {/* Status & Order */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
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
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="gradient" className="flex-1" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {project ? "Update Project" : "Create Project"}
            </Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
