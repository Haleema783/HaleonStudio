export interface Project {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  technologies: string[];
  imageUrl: string;
  screenshots: string[];
  liveUrl?: string;
  githubUrl?: string;
}

export const projects: Project[] = [
  {
    id: "western-wear-ecommerce",
    title: "Western Wear E-Commerce Site",
    shortDescription: "A complete online store for western fashion with modern UI and secure checkout.",
    fullDescription: "A fully functional e-commerce platform designed for western wear fashion. This project features a modern, responsive design with an intuitive shopping experience. Customers can browse products, filter by categories, add items to cart, and complete purchases through a secure checkout process.",
    features: [
      "Product catalog with categories and filters",
      "Shopping cart functionality",
      "User authentication and profiles",
      "Responsive design for all devices",
      "Admin dashboard for inventory management",
      "Order tracking system"
    ],
    technologies: ["React", "Next.js", "Tailwind CSS", "MongoDB", "Stripe"],
    imageUrl: "/placeholder.svg",
    screenshots: ["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"],
    liveUrl: "#",
    githubUrl: "#"
  },
  {
    id: "school-website",
    title: "School Website",
    shortDescription: "Professional educational institution website with modern features and easy navigation.",
    fullDescription: "A comprehensive school website designed to serve students, parents, and faculty. Features include admission information, academic programs, event calendars, news updates, and contact information. The site provides an excellent first impression for prospective students and their families.",
    features: [
      "Dynamic homepage with announcements",
      "Academic programs showcase",
      "Faculty and staff directory",
      "Event calendar and news section",
      "Online admission inquiry form",
      "Photo gallery and virtual tour"
    ],
    technologies: ["React", "Tailwind CSS", "Firebase", "Framer Motion"],
    imageUrl: "/placeholder.svg",
    screenshots: ["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"],
    liveUrl: "#"
  },
  {
    id: "gym-website",
    title: "Gym Website",
    shortDescription: "Dynamic fitness center website with class schedules and membership options.",
    fullDescription: "A high-energy gym website designed to attract new members and serve existing ones. Features bold visuals, class schedules, trainer profiles, and membership plans. The site motivates visitors to start their fitness journey with compelling calls-to-action.",
    features: [
      "Class schedule with booking system",
      "Trainer profiles and specializations",
      "Membership plans and pricing",
      "Fitness blog and tips",
      "Contact form and location map",
      "Gallery of facilities"
    ],
    technologies: ["React", "Tailwind CSS", "Framer Motion"],
    imageUrl: "/placeholder.svg",
    screenshots: ["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"],
    liveUrl: "#"
  },
  {
    id: "portfolio-website",
    title: "Portfolio Website",
    shortDescription: "Elegant personal portfolio showcasing creative work and professional achievements.",
    fullDescription: "A stunning portfolio website designed to showcase professional work and personal brand. Features smooth animations, project galleries, testimonials, and contact information. Perfect for freelancers, designers, and developers looking to make an impression.",
    features: [
      "Animated hero section",
      "Project showcase with filters",
      "Testimonials carousel",
      "Skills and experience timeline",
      "Blog section",
      "Contact form with validation"
    ],
    technologies: ["React", "Next.js", "Tailwind CSS", "Framer Motion"],
    imageUrl: "/placeholder.svg",
    screenshots: ["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"],
    liveUrl: "#",
    githubUrl: "#"
  },
  {
    id: "stationery-shop",
    title: "Stationery Shop Website",
    shortDescription: "Clean e-commerce platform for office and school supplies with easy ordering.",
    fullDescription: "An online stationery store with a clean, organized design perfect for browsing office and school supplies. Features include product categories, search functionality, wishlists, and a streamlined checkout process. Designed to make finding and ordering supplies quick and easy.",
    features: [
      "Product search and filters",
      "Wishlist functionality",
      "Category-based navigation",
      "Shopping cart and checkout",
      "Order history",
      "Promotional banners"
    ],
    technologies: ["React", "Tailwind CSS", "Firebase", "Stripe"],
    imageUrl: "/placeholder.svg",
    screenshots: ["/placeholder.svg", "/placeholder.svg", "/placeholder.svg"],
    liveUrl: "#"
  }
];
