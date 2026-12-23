'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const About = ({ paragraphs }: { paragraphs: string[] }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  if (paragraphs.length === 0) {
    return null;
  }

  return (
    <section id="about" className="py-12 md:py-20 lg:py-32 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="max-w-3xl mx-auto shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl sm:text-3xl lg:text-4xl font-headline text-center">
                About Me
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {paragraphs.map((text, index) => (
                <p
                  key={index}
                  className="text-base sm:text-lg text-muted-foreground leading-relaxed text-justify"
                >
                  {text}
                </p>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
