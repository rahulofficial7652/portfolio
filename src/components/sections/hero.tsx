'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Download, Send, FolderGit } from 'lucide-react';
import Image from 'next/image';

type HeroProps = {
  name: string;
  roleTitle: string;
  bio: string;
  profileImage: string;
  resumeUrl: string;
};

const Hero = ({ name, roleTitle, bio, profileImage, resumeUrl }: HeroProps) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.4 },
    },
  };

  return (
    <section id="home" className="py-12 md:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          className="grid md:grid-cols-2 gap-8 md:gap-12 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="text-center md:text-left order-2 md:order-1">
            <motion.h1
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-headline font-bold mb-4"
              variants={itemVariants}
            >
              {name}
            </motion.h1>
            <motion.p
              className="text-lg sm:text-xl md:text-2xl text-primary font-medium mb-4"
              variants={itemVariants}
            >
              {roleTitle}
            </motion.p>
            {bio ? (
              <motion.p
                className="text-base sm:text-lg text-muted-foreground mb-8"
                variants={itemVariants}
              >
                {bio}
              </motion.p>
            ) : null}
            <motion.div
              className="flex flex-col sm:flex-row justify-center md:justify-start gap-4"
              variants={itemVariants}
            >
              {resumeUrl ? (
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="mr-2 h-5 w-5" /> Download Resume
                  </a>
                </Button>
              ) : null}
              <Button size="lg" variant="destructive" className="w-full sm:w-auto" asChild>
                <a href="#projects">
                  <FolderGit className="mr-2 h-5 w-5" /> Projects
                </a>
              </Button>
              <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
                <a href="#contact">
                  <Send className="mr-2 h-5 w-5" /> Contact Me
                </a>
              </Button>
            </motion.div>
          </div>
          <motion.div
            className="flex justify-center order-1 md:order-2 mb-8 md:mb-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <div className="relative w-60 h-60 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96">
              <Image
                src={profileImage || '/image.jpg'}
                alt={`${name} profile photo`}
                fill
                priority
                sizes="(max-width: 768px) 256px, (max-width: 1024px) 320px, 384px"
                className="rounded-full shadow-2xl border-4 border-primary/10 object-cover object-[100%_10%] rotate-[5deg]"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
