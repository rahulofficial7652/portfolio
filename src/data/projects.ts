export type Project = {
  title: string;
  description: string;
  techStack: string[];
  type: string;
  liveDemoUrl: string;
  githubUrl: string;
  image: string;
  aiHint: string;
};

export const projects: Project[] = [
  {
    title: "Multi-Tenant ID Card SaaS Platform",
    description:
      "A scalable ID card management platform that allows organizations to manage employees, customize templates, and generate professional ID cards with secure authentication and cloud-based file handling.",
    techStack: ["Next.js", "MongoDB", "JWT", "AWS Lambda", "AWS S3"],
    type: "Private repo",
    liveDemoUrl: "https://cardexa.co.in/",
    githubUrl: "#",
    image: "https://placehold.co/600x400.png",
    aiHint: "id card dashboard",
  },
  {
    title: "PC Bazzar - E-Commerce Platform",
    description:
      "Built and shipped a production-ready e-commerce platform for a client selling computer hardware. Designed an optimized MongoDB schema to handle complex component specs, implemented dynamic product filtering, and managed seamless cart state for a smooth user experience.",
    techStack: [
      "Next.js",
      "React",
      "MongoDB Atlas",
      "Tailwind CSS",
      "Shadcn UI",
    ],
    type: "Private repo",
    liveDemoUrl: "https://www.pcbazzar.in/", // Yahan live link daal dena jab deploy ho jaye
    githubUrl: "null", // Yahan aapka repository link aayega
    image: "https://placehold.co/600x400.png", // PC Bazzar ka ek clean screenshot
    aiHint: "e-commerce store dashboard preview",
  },
];
