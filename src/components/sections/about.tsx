"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const About = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const variants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="about" className="py-12 md:py-20 lg:py-32 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          variants={variants}
          transition={{ duration: 0.6 }}
        >
          <Card className="max-w-3xl mx-auto shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl sm:text-3xl lg:text-4xl font-headline text-center">
                About Me
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-justify">
                Hi, I’m a backend developer who loves building the logic and
                systems that keep apps running smoothly. I mostly work with{" "}
                <b>Java</b> and <b>Spring Boot</b>, and I really enjoy figuring
                out how to handle complex things like multi-tenant setups and
                secure backend workflows.
              </p>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-justify">
                Lately, I&apos;ve been working on some cool projects like a
                Multi-Tenant ID Card SaaS platform (handling secure data
                isolation for vendors and admins) and an e-commerce platform. I
                use <b>Next.js</b> when I need to handle the full-stack side of
                things.
              </p>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-justify">
                I am pretty comfortable designing <b>REST APIs</b>, connecting
                databases like <b>PostgreSQL</b>, <b>MySQL</b>, or{" "}
                <b>MongoDB</b>, and deploying serverless pieces using{" "}
                <b>AWS S3 and Lambda</b> to process bulk files. For version
                control, I stick to <b>Git and GitHub</b>.
              </p>

              <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-justify">
                Right now, I am focusing on sharpening my{" "}
                <b>Data Structures & Algorithms (DSA)</b> skills and learning
                deep <b>System Desing</b> concepts so I can build even more
                scalable stuff. I just love solving real, practical problems
                through clean code.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
