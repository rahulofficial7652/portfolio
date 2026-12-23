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

export const dynamic = 'force-dynamic';

export default async function Home() {
  const { config, projects, recentPosts } = await getHomePageData();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-col mx-auto w-full max-w-full">
        <Hero />
        <About />
        {config.showProjectsSection ? <Projects projects={projects} /> : null}
        {config.showRecentPostsSection ? <RecentPosts posts={recentPosts} /> : null}
        {config.showSkillsSection ? <Skills /> : null}
        {config.showAchievementsSection ? <Achievements /> : null}
        {config.showContactSection ? <Contact /> : null}
      </main>
      <Footer />
    </div>
  );
}
