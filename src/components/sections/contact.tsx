'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Github, Globe, Instagram, Linkedin, Mail } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ContactForm } from '@/components/contact-form';

type ContactProps = {
  heading: string;
  subheading: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  instagramHandle: string;
  twitterUrl: string;
};

const Contact = ({
  heading,
  subheading,
  email,
  githubUrl,
  linkedinUrl,
  instagramUrl,
  instagramHandle,
  twitterUrl,
}: ContactProps) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const cleanLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <section id="contact" className="py-12 md:py-20 lg:py-32 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl sm:text-4xl lg:text-5xl font-headline">
                {heading || 'Get In Touch'}
              </CardTitle>
              <CardDescription className="text-base sm:text-lg">
                {subheading}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
                <div>
                  <h3 className="text-xl sm:text-2xl font-headline mb-4">Contact Information</h3>
                  <div className="space-y-4">
                    {email ? (
                      <div className="flex items-center gap-4">
                        <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                        <a
                          href={`mailto:${email}`}
                          className="hover:text-primary transition-colors text-sm sm:text-base break-all"
                        >
                          {email}
                        </a>
                      </div>
                    ) : null}
                    {linkedinUrl ? (
                      <div className="flex items-center gap-4">
                        <Linkedin className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors text-sm sm:text-base break-all"
                        >
                          {cleanLabel(linkedinUrl)}
                        </a>
                      </div>
                    ) : null}
                    {githubUrl ? (
                      <div className="flex items-center gap-4">
                        <Github className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                        <a
                          href={githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors text-sm sm:text-base break-all"
                        >
                          {cleanLabel(githubUrl)}
                        </a>
                      </div>
                    ) : null}
                    {instagramUrl ? (
                      <div className="flex items-center gap-4">
                        <Instagram className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                        <a
                          href={instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors text-sm sm:text-base break-all"
                        >
                          {instagramHandle || cleanLabel(instagramUrl)}
                        </a>
                      </div>
                    ) : null}
                    {twitterUrl ? (
                      <div className="flex items-center gap-4">
                        <Globe className="h-5 w-5 sm:h-6 sm:w-6 text-primary shrink-0" />
                        <a
                          href={twitterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-primary transition-colors text-sm sm:text-base break-all"
                        >
                          {cleanLabel(twitterUrl)}
                        </a>
                      </div>
                    ) : null}
                  </div>
                </div>
                <div>
                  <ContactForm />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default Contact;
