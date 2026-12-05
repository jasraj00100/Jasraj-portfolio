import { useState } from 'react';
import type { MediaAsset, PortfolioData } from '../../types/portfolio';
import { resolveAdminPreviewUrl, validateImageFile } from '../fileValidation';
import { ImageCropModal } from '../components/ImageCropModal';
import { MediaPickerModal } from '../components/MediaPickerModal';

const inputCls =
  'mt-1 w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-2 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none';

export function ProfilePanel({
  data,
  pendingPreviewMap,
  onChange,
  onUploadFile,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onChange: (updater: (prev: PortfolioData) => PortfolioData) => void;
  onUploadFile: (file: File, customName?: string) => Promise<MediaAsset | null>;
}) {
  const { profile } = data;
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [newTool, setNewTool] = useState('');
  const [error, setError] = useState<string | null>(null);

  const updateProfile = (patch: Partial<PortfolioData['profile']>) => {
    onChange((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const handleFileSelect = (file: File) => {
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const url = URL.createObjectURL(file);
    setCropSrc(url);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <h2 className="font-display text-xl font-semibold">Profile Picture</h2>
        <p className="mt-1 text-sm text-[#a5b1cd]">Upload, crop, replace, or remove your profile picture.</p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">{error}</div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-6">
          <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-[#2b3b5e] bg-[#0c1425]">
            {profile.avatar ? (
              <img
                src={resolveAdminPreviewUrl(profile.avatar, pendingPreviewMap)}
                alt={profile.avatarAlt || profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs text-[#a5b1cd]">No Photo</span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="cursor-pointer rounded-lg bg-[#7db2ff] px-4 py-2 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]">
              {profile.avatar ? 'Upload & Crop New' : 'Upload & Crop Photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelect(f);
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="rounded-lg border border-[#2b3b5e] bg-[#17223a] px-4 py-2 text-sm text-[#e9eefb] hover:border-[#7db2ff]"
            >
              Choose from Media
            </button>
            {profile.avatar && (
              <>
                <button
                  type="button"
                  onClick={() => setCropSrc(resolveAdminPreviewUrl(profile.avatar, pendingPreviewMap))}
                  className="rounded-lg border border-[#2b3b5e] px-4 py-2 text-sm text-[#e9eefb] hover:border-[#7db2ff]"
                >
                  Adjust / Crop
                </button>
                <button
                  type="button"
                  onClick={() => updateProfile({ avatar: '' })}
                  className="rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10"
                >
                  Remove
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 max-w-md">
          <label className="block text-xs font-medium text-[#a5b1cd]">Profile Picture Alt Text</label>
          <input
            type="text"
            value={profile.avatarAlt}
            onChange={(e) => updateProfile({ avatarAlt: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold">Basic Information &amp; Hero</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Display Name</label>
            <input type="text" value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Full Name (optional, used in footer)</label>
            <input type="text" value={profile.fullName} onChange={(e) => updateProfile({ fullName: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Role / Subtitle</label>
            <input type="text" value={profile.role} onChange={(e) => updateProfile({ role: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Headline Accent</label>
            <input type="text" value={profile.headline} onChange={(e) => updateProfile({ headline: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Location</label>
            <input type="text" value={profile.location} onChange={(e) => updateProfile({ location: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#a5b1cd]">Primary Email</label>
            <input type="email" value={profile.email} onChange={(e) => updateProfile({ email: e.target.value })} className={inputCls} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#a5b1cd]">Hero Introduction</label>
          <textarea
            rows={3}
            value={profile.intro}
            onChange={(e) => updateProfile({ intro: e.target.value })}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#a5b1cd]">Hero Tool Pills</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {profile.heroTools.map((t, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 rounded-full border border-[#2b3b5e] bg-[#0c1425] px-3 py-1 text-xs">
                {t}
                <button
                  type="button"
                  onClick={() => updateProfile({ heroTools: profile.heroTools.filter((_, i) => i !== idx) })}
                  className="text-[#a5b1cd] hover:text-red-300"
                  aria-label={`Remove ${t}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex max-w-sm gap-2">
            <input
              type="text"
              value={newTool}
              onChange={(e) => setNewTool(e.target.value)}
              placeholder="Add tool (e.g. SQL)"
              className="w-full rounded-lg border border-[#2b3b5e] bg-[#0c1425] px-3 py-1.5 text-sm text-[#e9eefb] focus:border-[#7db2ff] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!newTool.trim()) return;
                updateProfile({ heroTools: [...profile.heroTools, newTool.trim()] });
                setNewTool('');
              }}
              className="rounded-lg bg-[#1e2c4a] px-3 py-1.5 text-xs font-medium text-[#e9eefb] hover:bg-[#2b3b5e]"
            >
              Add
            </button>
          </div>
        </div>
      </div>

      {cropSrc && (
        <ImageCropModal
          imageSrc={cropSrc}
          onCancel={() => setCropSrc(null)}
          onSave={async (blob) => {
            const file = new File([blob], `profile-${Date.now()}.webp`, { type: 'image/webp' });
            const asset = await onUploadFile(file);
            if (asset) updateProfile({ avatar: asset.path });
            setCropSrc(null);
          }}
        />
      )}

      {showPicker && (
        <MediaPickerModal
          media={data.media}
          pendingPreviewMap={pendingPreviewMap}
          onUploadFile={onUploadFile}
          onSelect={(asset) => {
            updateProfile({ avatar: asset.path, avatarAlt: asset.alt || profile.avatarAlt });
            setShowPicker(false);
          }}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
}
