import type { PortfolioData, SocialLink } from '../../types/portfolio';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function SocialPanel({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
}) {
  const addLink = () => {
    const link: SocialLink = {
      id: `social-${Date.now()}`,
      platform: 'other',
      label: 'Portfolio / Website',
      url: 'https://',
      displayText: 'example.com',
      visible: true,
    };
    onChange((prev) => ({ ...prev, socialLinks: [...prev.socialLinks, link] }));
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold">Contact Section &amp; Quick Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs text-[#a5b1cd]">Primary Email</label>
            <input
              type="email"
              value={data.profile.email}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, profile: { ...prev.profile, email: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs text-[#a5b1cd]">LinkedIn URL (Hero CTA)</label>
            <input
              type="url"
              value={data.profile.linkedinUrl}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, profile: { ...prev.profile, linkedinUrl: e.target.value } }))
              }
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[#a5b1cd]">Contact Section Intro Text</label>
          <textarea
            rows={2}
            value={data.settings.contactLede}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, settings: { ...prev.settings, contactLede: e.target.value } }))
            }
            className={inputCls}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Social &amp; Contact Links</h3>
            <p className="text-xs text-[#a5b1cd]">Displayed in the Contact section.</p>
          </div>
          <button
            type="button"
            onClick={addLink}
            className="rounded-lg bg-[#7db2ff] px-3.5 py-2 text-xs font-semibold text-[#0c1425]"
          >
            + Add Link
          </button>
        </div>

        <div className="space-y-3">
          {data.socialLinks.map((link) => (
            <div key={link.id} className="grid gap-3 rounded-xl border border-[#243456] bg-[#0c1425] p-4 sm:grid-cols-12">
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#a5b1cd]">Platform</label>
                <select
                  value={link.platform}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === link.id ? { ...s, platform: e.target.value as SocialLink['platform'] } : s,
                      ),
                    }))
                  }
                  className={inputCls}
                >
                  <option value="email">Email</option>
                  <option value="github">GitHub</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="website">Website</option>
                  <option value="twitter">Twitter / X</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#a5b1cd]">Label</label>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) => (s.id === link.id ? { ...s, label: e.target.value } : s)),
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#a5b1cd]">URL</label>
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) => (s.id === link.id ? { ...s, url: e.target.value } : s)),
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] text-[#a5b1cd]">Display Text</label>
                <input
                  type="text"
                  value={link.displayText}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.map((s) =>
                        s.id === link.id ? { ...s, displayText: e.target.value } : s,
                      ),
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex items-end justify-end gap-2 sm:col-span-1">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      socialLinks: prev.socialLinks.filter((s) => s.id !== link.id),
                    }))
                  }
                  className="w-full rounded-lg border border-red-500/40 py-2 text-xs text-red-300"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
