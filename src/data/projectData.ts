export type Project = {
  title: string;
  description: string;
  techStack: string[];
  liveDemoUrl: string;
  githubUrl?: string;
  projectType?: string;
  caseStudyUrl: string;
  image: string;
  aiHint: string;
};

export const projects: Project[] = [

     {
    title: "Scalable Media Managaement cloud System",
    description:
      "Built a large scale and production ready media management system and upload end to end with a custom pipeline which is capable of handling 1000s of concurrent uploads, background processing, thumbnail generation, and cloud storage with chunked resumable uploads, retry mechanism . ",
    techStack: [
      "Next.js",
      "PoastgreSQL",
      "Shadcn UI",
      "AWS S3",
      "Spring Boot",
      "Java",
      "JPA",
      "Hibernate",
    ],
    liveDemoUrl: "#", // Yahan live link daal dena jab deploy ho jaye
    caseStudyUrl: "https://docs.google.com/document/d/1kfeEAKPfevqsTvsmH_eIHXSMRewneI8TR4deu0Gf9BY/edit?usp=sharing", // Yahan aapka repository link aayega
    image: "https://placehold.co/600x400.png", // PC Bazzar ka ek clean screenshot
    aiHint: "media management system dashboard preview",
  },

  {
    title: "Cardexa — Multi-TenantSaaS",
    description:
      "A web-based platform for managing organizations, employee data, ID card templates, and bulk ID card generation. Built with multi-tenant data isolation, JWT-based authentication, cloud file storage, and serverless PDF processing using AWS Lambda.",
    techStack: ["Next.js", "MongoDB", "JWT", "AWS Lambda", "AWS S3", "Tailwind CSS", "Shadcn UI"],
    liveDemoUrl: "https://cardexa.co.in/",
    caseStudyUrl: "https://docs.google.com/document/d/1mbIqzJOcEZ-67Is-9pJsBF0Nw53Klkq_o7ob5DFLC9k/edit?usp=sharing",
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
    liveDemoUrl: "https://www.pcbazzar.in/", // Yahan live link daal dena jab deploy ho jaye
    caseStudyUrl: "https://docs.google.com/document/d/1-YOK_KY4NXTGM2smdiLiQLC9mbWtnVRNNYIpzkKdhEc/edit?usp=sharing", // Yahan aapka repository link aayega
    image: "https://placehold.co/600x400.png", // PC Bazzar ka ek clean screenshot
    aiHint: "e-commerce store dashboard preview",
  },


 
];
