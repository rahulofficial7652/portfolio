'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Briefcase, GraduationCap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { IExperienceItem } from '@/models/SiteConfig';

const AchievementCard = ({
  achievement,
  index,
}: {
  achievement: IExperienceItem;
  index: number;
}) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const Icon = achievement.kind === 'EDUCATION' ? GraduationCap : Briefcase;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className="flex flex-col sm:flex-row items-center sm:items-start gap-4 relative z-10 text-center sm:text-left"
    >
      <div className="p-3 rounded-full bg-primary/10 flex-shrink-0">
        <Icon className="h-6 w-6 text-primary" />
      </div>

      <div className="flex-1 w-full">
        <Card className="h-full shadow-md hover:shadow-xl transition-shadow duration-300 bg-card">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-2">
              <div>
                <CardTitle className="text-xl font-headline">{achievement.title}</CardTitle>
                <p className="font-semibold text-primary">{achievement.issuer}</p>
              </div>
              <p className="text-sm text-muted-foreground whitespace-nowrap">{achievement.date}</p>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{achievement.description}</p>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

const Achievements = ({ items }: { items: IExperienceItem[] }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  if (items.length === 0) {
    return null;
  }

  return (
    <section id="experience" className="py-12 md:py-20 lg:py-32">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: -30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-headline text-center mb-8 md:mb-12">
            Experience &amp; Education
          </h2>
        </motion.div>

        <div className="relative max-w-2xl mx-auto px-4 sm:px-0">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 w-px bg-border h-full z-0" />
          <div className="space-y-8 sm:space-y-12">
            {items.map((achievement, index) => (
              <AchievementCard
                key={`${achievement.title}-${index}`}
                achievement={achievement}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Achievements;
