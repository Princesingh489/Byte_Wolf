export const profiles = {
  github: "https://github.com/Princesingh489",
  linkedin: "https://www.linkedin.com/in/princekumarsingh5/",
  whatsapp: "https://wa.me/918292179091",
  email: "raj9596price@gmail.com",
};

export const plans = [
  { name: "Essential", price: 10000, description: "A business website or a browser extension.",
    features: ["Responsive design", "Contact form and WhatsApp", "Basic search optimization", "Launch support"] },
  { name: "Standard", price: 25000, description: "A custom website or mobile app with a backend.",
    features: ["Website or Flutter app", "Backend and database", "Admin dashboard and login", "Hosting and launch support"] },
  { name: "Premium", price: 45000, description: "AI tools and automation for your team.",
    features: ["Custom AI assistant", "Workflow automation", "Analytics dashboards", "Priority support"] },
];

export const formatPrice = (price: number, usd: boolean) =>
  usd ? `$${Math.round(price / 80).toLocaleString("en-US")}` : `₹${price.toLocaleString("en-IN")}`;
