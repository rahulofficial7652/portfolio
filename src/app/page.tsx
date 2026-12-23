import Navbar from '@/components/sections/navbar';
import Hero from '@/components/sections/hero';
import About from '@/components/sections/about';
import Skills from '@/components/sections/skills';
import Projects from '@/components/sections/projects';
import RecentPosts from '@/components/sections/recent-posts';
import Achievements from '@/components/sections/achievements';
import Contact from '@/components/sections/contact';
import Footer from '@/components/footer';
import { getHomePageData } from '@/lib/portfolio-service';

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
