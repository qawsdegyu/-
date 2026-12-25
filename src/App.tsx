import { useState } from 'react';
import { CareerCVShowcase } from './components/CareerCVShowcase';
import { CoursesSection } from './components/CoursesSection';
import { ElectronicBag } from './components/ElectronicBag';
import { FaqAeoSection } from './components/FaqAeoSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { LessonGuides } from './components/LessonGuides';
import { MobileStickyBar } from './components/MobileStickyBar';
import { Navbar } from './components/Navbar';
import { SocialHub } from './components/SocialHub';
import { VideoModal } from './components/VideoModal';
import type { VideoSummaryItem } from './data/siteData';

type BagTab = 'worksheets' | 'exams' | 'videos' | 'textbook';

export default function App() {
  const [activeVideo, setActiveVideo] = useState<VideoSummaryItem | null>(null);
  const [bagTab, setBagTab] = useState<BagTab>('worksheets');

  return (
    <>
      <Navbar />
      <main>
        <Hero onOpenBagTab={setBagTab} />
        <CareerCVShowcase />
        <ElectronicBag
          activeTab={bagTab}
          onChangeTab={setBagTab}
          onSelectVideo={setActiveVideo}
        />
        <LessonGuides />
        <CoursesSection />
        <FaqAeoSection />
        <SocialHub />
      </main>
      <Footer />
      <MobileStickyBar />
      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
