import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  Star,
  FileText,
  Settings,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Loader2,
  Code2,
  Briefcase,
  Upload,
  Image as ImageIcon,
  Link2,
  MessageSquare,
} from "lucide-react";
import ProjectForm from "@/components/admin/ProjectForm";
import SkillForm from "@/components/admin/SkillForm";
import ServiceForm from "@/components/admin/ServiceForm";
import SocialLinkForm from "@/components/admin/SocialLinkForm";
import ContactMessagesTab from "@/components/admin/ContactMessagesTab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const sidebarItems = [
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: FolderKanban, label: "Projects", id: "projects" },
  { icon: Star, label: "Reviews", id: "reviews" },
  { icon: Code2, label: "Skills", id: "skills" },
  { icon: Briefcase, label: "Services", id: "services" },
  { icon: Link2, label: "Social Links", id: "social" },
  { icon: MessageSquare, label: "Messages", id: "messages" },
  { icon: FileText, label: "Content", id: "content" },
  { icon: Settings, label: "Settings", id: "settings" },
];

interface Project {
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
}

interface Review {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  message: string;
  status: string;
}

interface SiteContent {
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
}

interface NotificationSettings {
  admin_email: string;
  send_auto_reply: boolean;
  notifications_enabled: boolean;
}

interface Skill {
  id: string;
  name: string;
  level: number;
  color: string;
  display_order: number | null;
}

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  display_order: number | null;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  display_order: number;
  is_active: boolean;
}

export default function Admin() {
  const { user, isAdmin, isLoading, signIn, signUp, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [showSocialLinkForm, setShowSocialLinkForm] = useState(false);
  const [editingSocialLink, setEditingSocialLink] = useState<SocialLink | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContent>({
    hero_title: "",
    hero_subtitle: "",
    about_text: "",
  });
  const [savingContent, setSavingContent] = useState(false);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    admin_email: "haliimaakhan@gmail.com",
    send_auto_reply: true,
    notifications_enabled: true,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user && isAdmin) {
      fetchProjects();
      fetchReviews();
      fetchSkills();
      fetchServices();
      fetchSocialLinks();
      fetchSiteContent();
      fetchAvatar();
      fetchNotificationSettings();
    }
  }, [user, isAdmin]);

  const fetchServices = async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("display_order");
    if (!error && data) setServices(data);
  };

  const handleDeleteService = async (serviceId: string) => {
    const { error } = await supabase.from("services").delete().eq("id", serviceId);
    if (!error) {
      toast({ title: "Service deleted" });
      fetchServices();
    }
  };

  const fetchSocialLinks = async () => {
    const { data, error } = await supabase
      .from("social_links")
      .select("*")
      .order("display_order");
    if (!error && data) setSocialLinks(data);
  };

  const handleDeleteSocialLink = async (id: string) => {
    const { error } = await supabase.from("social_links").delete().eq("id", id);
    if (!error) {
      toast({ title: "Social link deleted" });
      fetchSocialLinks();
    }
  };

  const fetchAvatar = async () => {
    const { data, error } = await supabase
      .from("site_content")
      .select("content")
      .eq("id", "profile")
      .maybeSingle();

    if (!error && data?.content) {
      const c = data.content as Record<string, string>;
      if (c.avatar_url) setAvatarUrl(c.avatar_url);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    const fileExt = file.name.split(".").pop();
    const fileName = `profile-avatar-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("project-images")
      .upload(fileName, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploadingAvatar(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("project-images")
      .getPublicUrl(fileName);

    const newAvatarUrl = urlData.publicUrl;

    const { error: saveError } = await supabase
      .from("site_content")
      .upsert({
        id: "profile",
        content: { avatar_url: newAvatarUrl },
        updated_at: new Date().toISOString(),
      });

    if (saveError) {
      toast({ title: "Save failed", description: saveError.message, variant: "destructive" });
    } else {
      setAvatarUrl(newAvatarUrl);
      toast({ title: "Avatar updated!" });
    }
    setUploadingAvatar(false);
  };

  const fetchSkills = async () => {
    const { data, error } = await supabase
      .from("skills")
      .select("*")
      .order("display_order");
    if (!error && data) setSkills(data);
  };

  const handleDeleteSkill = async (skillId: string) => {
    const { error } = await supabase.from("skills").delete().eq("id", skillId);
    if (!error) {
      toast({ title: "Skill deleted" });
      fetchSkills();
    }
  };

  const fetchSiteContent = async () => {
    const { data, error } = await supabase
      .from("site_content")
      .select("*");
    
    if (!error && data) {
      const content: SiteContent = {
        hero_title: "",
        hero_subtitle: "",
        about_text: "",
      };
      
      data.forEach((item) => {
        const c = item.content as Record<string, string>;
        if (item.id === "hero") {
          content.hero_title = c.title || "";
          content.hero_subtitle = c.subtitle || "";
        } else if (item.id === "about") {
          content.about_text = c.text || "";
        }
      });
      
      setSiteContent(content);
    }
  };

  const handleSaveHero = async () => {
    setSavingContent(true);
    const { error } = await supabase
      .from("site_content")
      .upsert({
        id: "hero",
        content: {
          title: siteContent.hero_title,
          subtitle: siteContent.hero_subtitle,
        },
        updated_at: new Date().toISOString(),
      });
    
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Hero section updated!" });
    }
    setSavingContent(false);
  };

  const handleSaveAbout = async () => {
    setSavingContent(true);
    const { error } = await supabase
      .from("site_content")
      .upsert({
        id: "about",
        content: {
          text: siteContent.about_text,
        },
        updated_at: new Date().toISOString(),
      });
    
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "About section updated!" });
    }
    setSavingContent(false);
  };

  const fetchNotificationSettings = async () => {
    const { data, error } = await supabase
      .from("site_content")
      .select("content")
      .eq("id", "notifications")
      .maybeSingle();

    if (!error && data?.content) {
      const c = data.content as Record<string, unknown>;
      setNotificationSettings({
        admin_email: (c.admin_email as string) || "haliimaakhan@gmail.com",
        send_auto_reply: c.send_auto_reply !== false,
        notifications_enabled: c.notifications_enabled !== false,
      });
    }
  };

  const handleSaveNotifications = async () => {
    setSavingNotifications(true);
    const { error } = await supabase
      .from("site_content")
      .upsert({
        id: "notifications",
        content: {
          admin_email: notificationSettings.admin_email,
          send_auto_reply: notificationSettings.send_auto_reply,
          notifications_enabled: notificationSettings.notifications_enabled,
        },
        updated_at: new Date().toISOString(),
      });

    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Notification settings saved!" });
    }
    setSavingNotifications(false);
  };

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("display_order");
    if (!error && data) setProjects(data);
  };

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) setReviews(data);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);

    if (isSignUp) {
      const { error } = await signUp(loginData.email, loginData.password);
      if (error) {
        toast({ title: "Sign up failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Account created!", description: "Please contact admin for access privileges." });
        setIsSignUp(false);
      }
    } else {
      const { error } = await signIn(loginData.email, loginData.password);
      if (error) {
        toast({ title: "Login failed", description: error.message, variant: "destructive" });
      } else {
        toast({ title: "Welcome back!", description: "Successfully logged in." });
      }
    }
    setAuthLoading(false);
  };

  const handleReviewAction = async (reviewId: string, status: "approved" | "rejected") => {
    const { error } = await supabase
      .from("reviews")
      .update({ status })
      .eq("id", reviewId);
    
    if (!error) {
      toast({ title: `Review ${status}!` });
      fetchReviews();
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
    if (!error) {
      toast({ title: "Review deleted" });
      fetchReviews();
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    const { error } = await supabase.from("projects").delete().eq("id", projectId);
    if (!error) {
      toast({ title: "Project deleted" });
      fetchProjects();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    toast({ title: "Signed out successfully" });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-card rounded-2xl p-8 shadow-xl">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-serif font-bold gradient-text mb-2">
                Admin Panel
              </h1>
              <p className="text-muted-foreground">
                {isSignUp ? "Create an account" : "Sign in to manage your portfolio"}
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <Input
                  type="password"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" variant="gradient" className="w-full" disabled={authLoading}>
                {authLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {isSignUp ? "Create Account" : "Sign In"}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-sm text-primary hover:underline"
              >
                {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
              </button>
            </div>

            <div className="mt-4 text-center">
              <Link to="/" className="text-sm text-muted-foreground hover:text-primary">
                ← Back to Website
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don't have admin privileges. Contact the site owner to request access.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/">
              <Button variant="outline">Back to Site</Button>
            </Link>
            <Button variant="gradient" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-64 bg-card border-r border-border min-h-screen p-4 flex flex-col"
      >
        <div className="mb-8">
          <h2 className="text-xl font-serif font-bold gradient-text">Admin Panel</h2>
          <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
        </div>

        <nav className="flex-1 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeTab === item.id
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 border-t border-border space-y-2">
          <Link to="/">
            <Button variant="ghost" className="w-full justify-start gap-3">
              <LogOut className="w-5 h-5" />
              Back to Site
            </Button>
          </Link>
          <Button variant="ghost" className="w-full justify-start gap-3 text-destructive" onClick={handleSignOut}>
            <LogOut className="w-5 h-5" />
            Sign Out
          </Button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {activeTab === "dashboard" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-serif font-bold mb-8">Dashboard</h1>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                { label: "Total Projects", value: projects.length.toString(), icon: FolderKanban },
                { label: "Pending Reviews", value: reviews.filter(r => r.status === "pending").length.toString(), icon: Star },
                { label: "Approved Reviews", value: reviews.filter(r => r.status === "approved").length.toString(), icon: Check },
              ].map((stat, index) => (
                <div key={index} className="bg-card rounded-xl p-6 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                      <stat.icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                  </div>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "projects" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-serif font-bold">Projects</h1>
              <Button variant="gradient" onClick={() => { setEditingProject(null); setShowProjectForm(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </div>

            <div className="bg-card rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 font-semibold">Title</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-right p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-muted-foreground">
                        No projects yet. Add your first project!
                      </td>
                    </tr>
                  ) : (
                    projects.map((project) => (
                      <tr key={project.id} className="border-t border-border">
                        <td className="p-4">{project.title}</td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              project.status === "published"
                                ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                                : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                            }`}
                          >
                            {project.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingProject(project); setShowProjectForm(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteProject(project.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AnimatePresence>
              {showProjectForm && (
                <ProjectForm
                  project={editingProject}
                  onClose={() => setShowProjectForm(false)}
                  onSave={() => { setShowProjectForm(false); fetchProjects(); }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === "reviews" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-serif font-bold mb-8">Reviews</h1>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="bg-card rounded-xl p-8 text-center text-muted-foreground">
                  No reviews yet.
                </div>
              ) : (
                reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-card rounded-xl p-6 shadow-md flex items-start justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{review.name}</h3>
                        {review.role && <span className="text-sm text-muted-foreground">({review.role})</span>}
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            review.status === "approved"
                              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                              : review.status === "rejected"
                              ? "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                          }`}
                        >
                          {review.status}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{review.message}</p>
                      <div className="flex gap-1 mt-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating
                                ? "text-yellow-400 fill-yellow-400"
                                : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {review.status === "pending" && (
                        <>
                          <Button variant="ghost" size="icon" className="text-green-600" onClick={() => handleReviewAction(review.id, "approved")}>
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleReviewAction(review.id, "rejected")}>
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteReview(review.id)}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "skills" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-serif font-bold">Skills</h1>
              <Button variant="gradient" onClick={() => { setEditingSkill(null); setShowSkillForm(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Skill
              </Button>
            </div>

            <div className="bg-card rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 font-semibold">Skill</th>
                    <th className="text-left p-4 font-semibold">Level</th>
                    <th className="text-left p-4 font-semibold">Preview</th>
                    <th className="text-right p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        No skills yet. Add your first skill!
                      </td>
                    </tr>
                  ) : (
                    skills.map((skill) => (
                      <tr key={skill.id} className="border-t border-border">
                        <td className="p-4 font-medium">{skill.name}</td>
                        <td className="p-4">{skill.level}%</td>
                        <td className="p-4">
                          <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${skill.color}`}
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingSkill(skill); setShowSkillForm(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteSkill(skill.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AnimatePresence>
              {showSkillForm && (
                <SkillForm
                  skill={editingSkill}
                  onClose={() => setShowSkillForm(false)}
                  onSave={() => { setShowSkillForm(false); fetchSkills(); }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === "services" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-serif font-bold">Services</h1>
              <Button variant="gradient" onClick={() => { setEditingService(null); setShowServiceForm(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Service
              </Button>
            </div>

            <div className="bg-card rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 font-semibold">Title</th>
                    <th className="text-left p-4 font-semibold">Category</th>
                    <th className="text-left p-4 font-semibold">Icon</th>
                    <th className="text-right p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        No services yet. Add your first service!
                      </td>
                    </tr>
                  ) : (
                    services.map((service) => (
                      <tr key={service.id} className="border-t border-border">
                        <td className="p-4 font-medium">{service.title}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            service.category === "main"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                              : "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                          }`}>
                            {service.category === "main" ? "Main" : "Free"}
                          </span>
                        </td>
                        <td className="p-4 text-muted-foreground">{service.icon}</td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingService(service); setShowServiceForm(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteService(service.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AnimatePresence>
              {showServiceForm && (
                <ServiceForm
                  service={editingService}
                  onClose={() => setShowServiceForm(false)}
                  onSave={() => { setShowServiceForm(false); fetchServices(); }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === "social" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-serif font-bold">Social Links</h1>
              <Button variant="gradient" onClick={() => { setEditingSocialLink(null); setShowSocialLinkForm(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Social Link
              </Button>
            </div>

            <div className="bg-card rounded-xl shadow-md overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-4 font-semibold">Platform</th>
                    <th className="text-left p-4 font-semibold">URL</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-right p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {socialLinks.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted-foreground">
                        No social links yet. Add your first social link!
                      </td>
                    </tr>
                  ) : (
                    socialLinks.map((link) => (
                      <tr key={link.id} className="border-t border-border">
                        <td className="p-4 font-medium">{link.platform}</td>
                        <td className="p-4 text-sm text-muted-foreground truncate max-w-xs">{link.url}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            link.is_active
                              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                              : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                          }`}>
                            {link.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" onClick={() => { setEditingSocialLink(link); setShowSocialLinkForm(true); }}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteSocialLink(link.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <AnimatePresence>
              {showSocialLinkForm && (
                <SocialLinkForm
                  socialLink={editingSocialLink}
                  onClose={() => setShowSocialLinkForm(false)}
                  onSave={() => { setShowSocialLinkForm(false); fetchSocialLinks(); }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {activeTab === "messages" && (
          <ContactMessagesTab />
        )}

        {activeTab === "content" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-serif font-bold mb-8">Edit Content</h1>

            <div className="space-y-6">
              {/* Avatar Upload */}
              <div className="bg-card rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold mb-4">Profile Avatar</h2>
                <div className="flex items-center gap-6">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-3">
                      Upload a new profile picture. This will be displayed on the hero and about sections.
                    </p>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                        disabled={uploadingAvatar}
                      />
                      <Button variant="outline" asChild disabled={uploadingAvatar}>
                        <span>
                          {uploadingAvatar ? (
                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          ) : (
                            <Upload className="w-4 h-4 mr-2" />
                          )}
                          {uploadingAvatar ? "Uploading..." : "Upload New Avatar"}
                        </span>
                      </Button>
                    </label>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold mb-4">Hero Section</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Title</label>
                    <Input
                      value={siteContent.hero_title}
                      onChange={(e) => setSiteContent({ ...siteContent, hero_title: e.target.value })}
                      placeholder="Hi, I'm Haleema — A Passionate Full Stack Web Developer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subtitle</label>
                    <Textarea
                      value={siteContent.hero_subtitle}
                      onChange={(e) => setSiteContent({ ...siteContent, hero_subtitle: e.target.value })}
                      placeholder="Transforming ideas into beautiful digital experiences."
                      rows={2}
                    />
                  </div>
                  <Button variant="gradient" onClick={handleSaveHero} disabled={savingContent}>
                    {savingContent ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Changes
                  </Button>
                </div>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold mb-4">About Section</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">About Text</label>
                    <Textarea
                      value={siteContent.about_text}
                      onChange={(e) => setSiteContent({ ...siteContent, about_text: e.target.value })}
                      placeholder="I'm Haleema, a self-taught Web Developer..."
                      rows={6}
                    />
                  </div>
                  <Button variant="gradient" onClick={handleSaveAbout} disabled={savingContent}>
                    {savingContent ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "settings" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl font-serif font-bold mb-8">Settings</h1>

            <div className="space-y-6">
              <div className="bg-card rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold mb-4">Account</h2>
                <p className="text-muted-foreground mb-2">Logged in as: {user.email}</p>
                <p className="text-muted-foreground mb-4">Role: Admin</p>
                <Button variant="destructive" onClick={handleSignOut}>Sign Out</Button>
              </div>

              <div className="bg-card rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold mb-4">Email Notifications</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Configure how you receive notifications when visitors submit the contact form.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="font-medium">Enable Notifications</label>
                      <p className="text-sm text-muted-foreground">Receive email alerts for new messages</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.notifications_enabled}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, notifications_enabled: e.target.checked })}
                      className="w-5 h-5 rounded border-border"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <label className="font-medium">Send Auto-Reply</label>
                      <p className="text-sm text-muted-foreground">Automatically send confirmation to visitors</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.send_auto_reply}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, send_auto_reply: e.target.checked })}
                      className="w-5 h-5 rounded border-border"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Admin Email</label>
                    <Input
                      type="email"
                      value={notificationSettings.admin_email}
                      onChange={(e) => setNotificationSettings({ ...notificationSettings, admin_email: e.target.value })}
                      placeholder="your@email.com"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Contact form notifications will be sent to this email
                    </p>
                  </div>

                  <Button variant="gradient" onClick={handleSaveNotifications} disabled={savingNotifications}>
                    {savingNotifications && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                    Save Notification Settings
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
