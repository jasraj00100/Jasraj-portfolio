import { useState } from 'react';
import type { PortfolioData } from '../../types/portfolio';
import { resolveAdminPreviewUrl, validatePdfFile } from '../fileValidation';

export function ResumePanel({
  data,
  pendingPreviewMap,
  onUploadResume,
  onRemoveResume,
}: {
  data: PortfolioData;
  pendingPreviewMap: Map<string, string>;
  onUploadResume: (file: File) => Promise<void>;
  onRemoveResume: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const activeUrl = data.profile.resumeUrl
    ? resolveAdminPreviewUrl(data.profile.resumeUrl, pendingPreviewMap)
    : '';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#243456] bg-[#111a2e] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold">Resume (PDF)</h2>
            <p className="mt-1 text-sm text-[#a5b1cd]">
              Uploading or replacing your resume automatically updates the Download Resume buttons across the portfolio.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="cursor-pointer rounded-lg bg-[#7db2ff] px-4 py-2.5 text-sm font-semibold text-[#0c1425] hover:bg-[#97c2ff]">
              {uploading ? 'Uploading…' : data.profile.resumeUrl ? 'Replace Resume PDF' : 'Upload Resume PDF'}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                disabled={uploading}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const err = validatePdfFile(file);
                  if (err) {
                    setError(err);
                    return;
                  }
                  setError(null);
                  setUploading(true);
                  await onUploadResume(file);
                  setUploading(false);
                  e.target.value = '';
                }}
              />
            </label>
            {activeUrl && (
              <>
                <a
                  href={activeUrl}
                  download={data.profile.resumeFilename || 'resume.pdf'}
                  className="rounded-lg border border-[#2b3b5e] bg-[#17223a] px-4 py-2.5 text-sm text-[#e9eefb] hover:border-[#7db2ff]"
                >
                  Download Current
                </a>
                <button
                  type="button"
                  onClick={onRemoveResume}
                  className="rounded-lg border border-red-500/40 px-4 py-2.5 text-sm text-red-300 hover:bg-red-500/10"
                >
                  Remove Resume
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">{error}</div>
        )}
      </div>

      {activeUrl ? (
        <div className="overflow-hidden rounded-2xl border border-[#243456] bg-[#111a2e] p-4">
          <p className="mb-3 text-xs text-[#a5b1cd]">
            Active file: <code className="text-[#e9eefb]">{data.profile.resumeUrl}</code>
          </p>
          <iframe
            src={activeUrl}
            title="Resume Preview"
            className="h-[650px] w-full rounded-xl border border-[#2b3b5e] bg-white"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#2b3b5e] bg-[#111a2e]/50 p-10 text-center">
          <p className="text-sm text-[#a5b1cd]">No resume PDF is currently attached. Upload a PDF above to enable the Resume buttons.</p>
        </div>
      )}
    </div>
  );
}
