import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: string;
  name: string;
  role: string | null;
  rating: number;
  message: string;
}

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", role: "", rating: 5, message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("reviews")
      .select("id, name, role, rating, message")
      .eq("status", "approved")
      .order("created_at", { ascending: false });
    
    if (!error && data && data.length > 0) {
      setReviews(data);
    } else {
      // Use placeholder reviews if none exist
      setReviews([
        { id: "1", name: "Ahmad Khan", role: "Business Owner", rating: 5, message: "Haleema built a professional and fast website for my business. Very easy to work with and highly recommended. The attention to detail was exceptional!" },
        { id: "2", name: "Sarah Ali", role: "Boutique Owner", rating: 5, message: "Amazing work on my e-commerce store! Sales have increased since the launch. The design is beautiful and my customers love shopping on the new site." },
      ]);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { error } = await supabase.from("reviews").insert({
      name: formData.name,
      role: formData.role || null,
      rating: formData.rating,
      message: formData.message,
      status: "pending",
    });

    if (error) {
      toast({ title: "Error", description: "Failed to submit review. Please try again.", variant: "destructive" });
    } else {
      toast({ title: "Review submitted!", description: "Your review will appear after approval." });
      setFormData({ name: "", role: "", rating: 5, message: "" });
      setShowForm(false);
    }
    setIsSubmitting(false);
  };

  const nextReview = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Testimonials
          </span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            Client <span className="gradient-text">Reviews</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            What my clients say about working with me.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          {/* Main Review Card */}
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="bg-card rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden"
              >
                {/* Quote icon */}
                <div className="absolute top-6 right-6 opacity-10">
                  <Quote className="w-24 h-24 text-primary" />
                </div>

                {/* Rating */}
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-6 h-6 ${
                        i < reviews[currentIndex].rating
                          ? "text-yellow-400 fill-yellow-400"
                          : "text-muted"
                      }`}
                    />
                  ))}
                </div>

                {/* Message */}
                <p className="text-xl md:text-2xl font-medium mb-8 leading-relaxed">
                  "{reviews[currentIndex].message}"
                </p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full gradient-bg flex items-center justify-center">
                    <span className="text-xl font-bold text-primary-foreground">
                      {reviews[currentIndex].name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-lg">
                      {reviews[currentIndex].name}
                    </h4>
                    {reviews[currentIndex].role && (
                      <p className="text-muted-foreground text-sm">
                        {reviews[currentIndex].role}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-center gap-4 mt-8">
              <Button variant="outline" size="icon" onClick={prevReview} className="rounded-full">
                <ChevronLeft className="w-5 h-5" />
              </Button>
              
              <div className="flex items-center gap-2">
                {reviews.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentIndex ? "w-8 gradient-bg" : "bg-muted hover:bg-muted-foreground/50"
                    }`}
                  />
                ))}
              </div>

              <Button variant="outline" size="icon" onClick={nextReview} className="rounded-full">
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Leave Review Button */}
          <div className="text-center mt-12">
            <Button variant="gradient" onClick={() => setShowForm(!showForm)}>
              {showForm ? "Cancel" : "Leave a Review"}
            </Button>
          </div>

          {/* Review Form */}
          <AnimatePresence>
            {showForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSubmitReview}
                className="mt-8 bg-card rounded-2xl p-6 shadow-lg"
              >
                <h3 className="text-xl font-serif font-bold mb-4">Share Your Experience</h3>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Your Role</label>
                    <Input
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      placeholder="Business Owner"
                    />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Rating *</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({ ...formData, rating: star })}
                        className="p-1"
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            star <= formData.rating
                              ? "text-yellow-400 fill-yellow-400"
                              : "text-muted hover:text-yellow-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Your Message *</label>
                  <Textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Share your experience working with me..."
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit" variant="gradient" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Review"}
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
