export type Achievement = {
  title: string;
  issuer: string;
  date: string;
  description: string;
};

export const achievements: Achievement[] = [
  {
    title: 'Full Stack Web Development',
    issuer: 'AccioJob',
    date: '2025 - Present',
    description: 'Intensive development program focused on full-stack engineering. Mastering modern web technologies, building end-to-end applications, and integrating scalable frontends with robust database solutions.',
  },
  {
    title: 'Advanced Java Backend Architecture',
    issuer: 'AccioJob',
    date: '2025 - Present',
    description: 'Deep-diving into Java enterprise development, core Data Structures & Algorithms (DSA), and object-oriented systems. Specialized in building secure REST APIs and multi-tenant backend architectures.',
  },
  {
    title: 'Bachelor of Arts (BA)',
    issuer: 'Mahatma Gandhi Kashi Vidyapeeth University',
    date: '2023',   
    description: 'Developed strong analytical thinking, structured communication, and problem-solving skills, which help me approach software engineering with a unique, user-centric perspective.',
  },
];
