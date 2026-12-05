import { useEffect, useRef, useState } from 'react';
import type { PortfolioData } from '../../types/portfolio';
import type { AdminNavId } from '../types';

const sectionToNav: Record<string, AdminNavId> = {
  home: 'profile',
  about: 'about',
  skills: 'skills',
  workflow: 'sections',
  projects: 'projects',
  powerbi: 'projects',
  experience: 'experience',
  github: 'settings',
  achievements: 'education',
  learning: 'education',
  contact: 'social',
};

export function PreviewModal({
  data,
  pendingPreviewMap,
  onJumpToSection,
  onClose,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onJumpToSection: (nav: AdminNavId, sectionId?: string) => void;
  onClose: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [visualEdit, setVisualEdit] = useState(true);
  const [ready, setReady] = useState(false);

  // Replace pending upload paths with in-memory data URLs for live preview of unsaved images
  const previewPayload = (): PortfolioData => {
    if (pendingPreviewMap.size === 0) return data;
    let json = JSON.stringify(data);
    for (const [pubPath, dataUrl] of pendingPreviewMap.entries()) {
      json = json.split(JSON.stringify(pubPath)).join(JSON.stringify(dataUrl));
    }
    return JSON.parse(json) as PortfolioData;
  };

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'PORTFOLIO_PREVIEW_READY') {
        setReady(true);
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'PORTFOLIO_PREVIEW_DATA', payload: previewPayload() },
          window.location.origin,
        );
        iframeRef.current?.contentWindow?.postMessage(
          { type: 'PORTFOLIO_VISUAL_EDIT_MODE', enabled: visualEdit },
          window.location.origin,
        );
      }
      if (e.data?.type === 'PORTFOLIO_SELECT_SECTION' && e.data.sectionId) {
        const nav = sectionToNav[e.data.sectionId] || 'sections';
        onJumpToSection(nav, e.data.sectionId);
        onClose();
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  });

  useEffect(() => {
    if (!ready) return;
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'PORTFOLIO_PREVIEW_DATA', payload: previewPayload() },
      window.location.origin,
    );
  }, [data, ready]);

  useEffect(() => {
    if (!ready) return;
    iframeRef.current?.contentWindow?.postMessage(
      { type: 'PORTFOLIO_VISUAL_EDIT_MODE', enabled: visualEdit },
      window.location.origin,
    );
  }, [visualEdit, ready]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#080d1a]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243456] bg-[#111a2e] px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold text-[#e9eefb]">Live Portfolio Preview</span>
          <span className="rounded-full bg-[#7db2ff]/15 px-2.5 py-0.5 text-xs text-[#7db2ff]">
            Includes unsaved draft changes
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVisualEdit((v) => !v)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              visualEdit
                ? 'border-[#7db2ff] bg-[#7db2ff]/20 text-[#7db2ff]'
                : 'border-[#2b3b5e] text-[#a5b1cd] hover:text-white'
            }`}
          >
            {visualEdit ? 'Click-to-Edit: ON' : 'Click-to-Edit: OFF'}
          </button>

          <div className="flex overflow-hidden rounded-lg border border-[#2b3b5e]">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`px-3 py-1.5 text-xs ${viewport === 'desktop' ? 'bg-[#1e2c4a] text-white' : 'text-[#a5b1cd]'}`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`px-3 py-1.5 text-xs ${viewport === 'mobile' ? 'bg-[#1e2c4a] text-white' : 'text-[#a5b1cd]'}`}
            >
              Mobile (375px)
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#e9eefb] px-3.5 py-1.5 text-xs font-semibold text-[#0c1425] hover:bg-white"
          >
            Exit Preview
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center overflow-auto p-4">
        <iframe
          ref={iframeRef}
          title="Portfolio Live Preview"
          src="../?preview=1"
          className={`h-full rounded-xl border border-[#2b3b5e] bg-[#111a2e] shadow-2xl transition-all ${
            viewport === 'mobile' ? 'w-[375px]' : 'w-full'
          }`}
        />
      </div>
    </div>
  );
}
