import dynamic from 'next/dynamic';
import Navbar from '@/components/sections/navbar';
import Hero from '@/components/sections/hero';
import Footer from '@/components/footer';
import { getHomePageData } from '@/lib/portfolio-service';

const About = dynamic(() => import('@/components/sections/about'));
const Projects = dynamic(() => import('@/components/sections/projects'));
const RecentPosts = dynamic(() => import('@/components/sections/recent-posts'));
const Skills = dynamic(() => import('@/components/sections/skills'));
const Achievements = dynamic(() => import('@/components/sections/achievements'));
const Contact = dynamic(() => import('@/components/sections/contact'));

export const revalidate = 60;

export default async function Home() {
  const { config, projects, recentPosts } = await getHomePageData();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar brandName={config.profileName} />
      <main className="flex flex-col mx-auto w-full max-w-full">
        <Hero
          name={config.profileName}
          roleTitle={config.roleTitle}
          bio={config.heroBio}
          profileImage={config.profileImage}
          resumeUrl={config.resumeUrl}
        />
        <About paragraphs={config.aboutParagraphs} />
        {config.showProjectsSection ? <Projects projects={projects} /> : null}
        {config.showRecentPostsSection ? <RecentPosts posts={recentPosts} /> : null}
        {config.showSkillsSection ? <Skills categories={config.skillCategories} /> : null}
        {config.showAchievementsSection ? <Achievements items={config.experiences} /> : null}
        {config.showContactSection ? (
          <Contact
            heading={config.contactHeading}
            subheading={config.contactSubheading}
            email={config.contactEmail}
            githubUrl={config.githubUrl}
            linkedinUrl={config.linkedinUrl}
            instagramUrl={config.instagramUrl}
            instagramHandle={config.instagramHandle}
            twitterUrl={config.twitterUrl}
          />
        ) : null}
      </main>
      <Footer
        copyrightName={config.copyrightName}
        email={config.contactEmail}
        githubUrl={config.githubUrl}
        linkedinUrl={config.linkedinUrl}
      />
    </div>
  );
}
