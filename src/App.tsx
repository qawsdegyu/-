import { useState } from 'react';
import { CareerCVShowcase } from './components/CareerCVShowcase';
import { CoursesSection } from './components/CoursesSection';
import { ElectronicBag } from './components/ElectronicBag';
import { FaqAeoSection } from './components/FaqAeoSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LessonGuides } from './components/LessonGuides';
import { Navbar } from './components/Navbar';
import { SocialHub } from './components/SocialHub';
import { VideoModal } from './components/VideoModal';
import type { VideoSummaryItem } from './data/siteData';
import { TabBar } from './seo/siteNav';

type BagTab = 'worksheets' | 'exams' | 'videos' | 'textbook';

export default function App() {
  const [activeVideo, setActiveVideo] = useState<VideoSummaryItem | null>(null);
  const [bagTab, setBagTab] = useState<BagTab>('worksheets');

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <LessonGuides />
        <ElectronicBag
          activeTab={bagTab}
          onChangeTab={setBagTab}
          onSelectVideo={setActiveVideo}
        />
        <CoursesSection />
        <CareerCVShowcase />
        <FaqAeoSection />
        <SocialHub />
      </main>
      <Footer />
      <TabBar />
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
