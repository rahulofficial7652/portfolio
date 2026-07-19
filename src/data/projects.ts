export type Project = {
  title: string;
  description: string;
  techStack: string[];
  type: string;
  liveDemoUrl: string;
  caseStudyUrl: string;
  image: string;
  aiHint: string;
};

export const projects: Project[] = [
  {
    title: "Cardexa — Multi-Tenant ID Card SaaS",
    description:
      "A web-based platform for managing organizations, employee data, ID card templates, and bulk ID card generation. Built with multi-tenant data isolation, JWT-based authentication, cloud file storage, and serverless PDF processing using AWS Lambda.",
    techStack: ["Next.js", "MongoDB", "JWT", "AWS Lambda", "AWS S3"],
    type: "Private repo",
    liveDemoUrl: "https://cardexa.co.in/",
    caseStudyUrl: "#",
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
    caseStudyUrl: "null", // Yahan aapka repository link aayega
    image: "https://placehold.co/600x400.png", // PC Bazzar ka ek clean screenshot
    aiHint: "e-commerce store dashboard preview",
  },
];
