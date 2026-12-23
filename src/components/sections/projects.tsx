'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { BookOpen, Code2, ExternalLink, Github, Star } from 'lucide-react';
import type { PublicProjectDTO } from '@/lib/portfolio-service';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const ProjectCard = ({ project, index }: { project: PublicProjectDTO; index: number }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0 },
  };

  const hasLiveDemo = Boolean(project.liveDemoUrl && project.liveDemoUrl !== '#');
  const hasGithub = Boolean(project.githubUrl && project.githubUrl !== '#');

  return (
    <motion.div
      ref={ref}
      variants={cardVariants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
    >
      <Card className="flex flex-col h-full overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 bg-card">
        <div className="relative h-48 w-full bg-muted">
          {project.coverImage ? (
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              className="object-cover"
              data-ai-hint={project.aiHint || undefined}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/15 via-background to-secondary">
              <Code2 className="h-10 w-10 text-primary/60" />
            </div>
          )}
          {project.isFeatured ? (
            <Badge className="absolute left-3 top-3 gap-1 shadow-sm">
              <Star className="h-3 w-3 fill-current" /> Featured
            </Badge>
          ) : null}
        </div>
        <CardHeader>
          <CardTitle className="font-headline text-xl">{project.title}</CardTitle>
          <CardDescription className="leading-relaxed">{project.shortDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <Badge key={tech} variant="secondary">
                {tech}
              </Badge>
            ))}
          </div>
        </CardContent>
        {(project.linkedBlogSlug || hasLiveDemo || hasGithub) && (
          <CardFooter className="flex flex-wrap gap-2 pt-2">
            {project.linkedBlogSlug ? (
              <Button variant="destructive" size="sm" asChild className="flex-1 min-w-[130px]">
                <Link href={`/blog/${project.linkedBlogSlug}`}>
                  <BookOpen className="mr-2 h-4 w-4" /> Case Study
                </Link>
              </Button>
            ) : null}
            {hasLiveDemo ? (
              <Button size="sm" asChild className="flex-1 min-w-[120px]">
                <a href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" /> Live Demo
                </a>
              </Button>
            ) : null}
            {hasGithub ? (
              <Button variant="outline" size="sm" asChild>
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  <Github className="mr-2 h-4 w-4" /> Code
                </a>
              </Button>
            ) : null}
          </CardFooter>
        )}
      </Card>
    </motion.div>
  );
};

export default function Projects({ projects }: { projects: PublicProjectDTO[] }) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="projects" className="py-12 md:py-20 lg:py-32 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={headerVariants}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-headline text-center mb-8 md:mb-12">
            My Projects
          </h2>
        </motion.div>

        {projects.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Featured projects will be published here soon.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
