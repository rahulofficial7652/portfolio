import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';
import { Button } from './ui/button';

type FooterProps = {
  copyrightName?: string;
  email?: string;
  githubUrl?: string;
  linkedinUrl?: string;
};

const Footer: React.FC<FooterProps> = ({
  copyrightName = 'Rahul',
  email = '',
  githubUrl = '',
  linkedinUrl = '',
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row justify-between items-center">
        <p className="text-sm text-muted-foreground mb-4 sm:mb-0">
          &copy; {currentYear} {copyrightName}. All Rights Reserved.
        </p>
        <div className="flex items-center space-x-2">
          {githubUrl ? (
            <Button variant="ghost" size="icon" asChild>
              <a href={githubUrl} aria-label="GitHub" target="_blank" rel="noopener noreferrer">
                <Github className="h-5 w-5" />
              </a>
            </Button>
          ) : null}
          {email ? (
            <Button variant="ghost" size="icon" asChild>
              <a href={`mailto:${email}`} aria-label="Mail">
                <Mail className="h-5 w-5" />
              </a>
            </Button>
          ) : null}
          {linkedinUrl ? (
            <Button variant="ghost" size="icon" asChild>
              <a href={linkedinUrl} aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                <Linkedin className="h-5 w-5" />
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
