import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Workflow } from './components/Workflow';
import { Projects } from './components/Projects';
import { PowerBI } from './components/PowerBI';
import { Experience } from './components/Experience';
import { GitHubActivity } from './components/GitHubActivity';
import { Achievements, Learning } from './components/Achievements';
import { Contact } from './components/Contact';
import { CustomSection } from './components/CustomSection';
import { Footer } from './components/Footer';

function PortfolioContent() {
  const { data } = usePortfolio();
  const visibleSections = data.sections.filter((s) => s.visible);

  return (
    <>
      <Navbar />
      <main id="main">
        {visibleSections.map((sec, idx) => {
          const tone: 'base' | 'deep' = idx % 2 === 1 ? 'deep' : 'base';
          switch (sec.type) {
            case 'hero':
              return <Hero key={sec.id} />;
            case 'about':
              return <About key={sec.id} title={sec.title} tone={tone} />;
            case 'skills':
              return <Skills key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'workflow':
              return <Workflow key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'projects':
              return <Projects key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'powerbi':
              return <PowerBI key={sec.id} title={sec.title} tone="paper" />;
            case 'experience':
              return <Experience key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'github':
              return <GitHubActivity key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'achievements':
              return <Achievements key={sec.id} title={sec.title} tone={tone} />;
            case 'learning':
              return <Learning key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'contact':
              return <Contact key={sec.id} title={sec.title} lede={sec.lede} tone={tone} />;
            case 'custom':
              return <CustomSection key={sec.id} section={sec} tone={tone} />;
            default:
              return null;
          }
        })}
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioContent />
    </PortfolioProvider>
  );
}
