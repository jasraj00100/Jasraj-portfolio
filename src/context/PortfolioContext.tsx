import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import defaultPortfolio from '../data/portfolio.json';
import type { PortfolioData } from '../types/portfolio';

type PortfolioContextValue = {
  data: PortfolioData;
  isPreview: boolean;
  visualEditMode: boolean;
  onSelectSection?: (sectionId: string) => void;
};

const PortfolioContext = createContext<PortfolioContextValue>({
  data: defaultPortfolio as PortfolioData,
  isPreview: false,
  visualEditMode: false,
});

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isPreview = params?.get('preview') === '1';

  const [data, setData] = useState<PortfolioData>(defaultPortfolio as PortfolioData);
  const [visualEditMode, setVisualEditMode] = useState(false);

  useEffect(() => {
    if (!isPreview) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'PORTFOLIO_PREVIEW_DATA' && event.data.payload) {
        setData(event.data.payload as PortfolioData);
      }
      if (event.data?.type === 'PORTFOLIO_VISUAL_EDIT_MODE') {
        setVisualEditMode(Boolean(event.data.enabled));
      }
    };

    window.addEventListener('message', handleMessage);
    window.parent?.postMessage({ type: 'PORTFOLIO_PREVIEW_READY' }, window.location.origin);
    return () => window.removeEventListener('message', handleMessage);
  }, [isPreview]);

  useEffect(() => {
    if (data.settings?.siteTitle) {
      document.title = data.settings.siteTitle;
    }
  }, [data.settings?.siteTitle]);

  const onSelectSection = isPreview
    ? (sectionId: string) => {
        window.parent?.postMessage({ type: 'PORTFOLIO_SELECT_SECTION', sectionId }, window.location.origin);
      }
    : undefined;

  return (
    <PortfolioContext.Provider value={{ data, isPreview, visualEditMode, onSelectSection }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}
