import type { PortfolioData } from '../types/portfolio';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export function sanitizeFilename(name: string): string {
  const parts = name.trim().toLowerCase().split('.');
  const ext = parts.length > 1 ? parts.pop()!.replace(/[^a-z0-9]/g, '') : '';
  const base = parts
    .join('-')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';
  return ext ? `${base}.${ext}` : base;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `Unsupported image format (${file.type || 'unknown'}). Use JPG, PNG, WebP, or SVG.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed is 5 MB.`;
  }
  return null;
}

export function validatePdfFile(file: File): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return 'Only PDF files (.pdf) are allowed for resumes and documents.';
  }
  if (file.size > MAX_PDF_BYTES) {
    return `PDF is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum allowed is 10 MB.`;
  }
  return null;
}

export function fileToBase64(file: Blob): Promise<{ base64: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const comma = dataUrl.indexOf(',');
      resolve({
        base64: comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl,
        dataUrl,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Resolves a publicPath (like "./uploads/ola/overview.webp") to a URL that works from /admin/ too. */
export function resolveAdminPreviewUrl(path: string, pendingPreviewMap?: Map<string, string>): string {
  if (!path) return '';
  if (pendingPreviewMap?.has(path)) return pendingPreviewMap.get(path)!;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const clean = path.replace(/^\.\//, '');
  return `../${clean}`;
}

/** Returns human-readable list of places where a media asset path is currently referenced. */
export function getMediaUsage(data: PortfolioData, assetPath: string): string[] {
  const usedIn: string[] = [];
  if (data.profile.avatar === assetPath) usedIn.push('Profile Picture');
  if (data.profile.resumeUrl === assetPath) usedIn.push('Resume Button');

  for (const p of data.projects) {
    if (p.thumbnail === assetPath) usedIn.push(`Project Thumbnail: ${p.name}`);
    if (p.screenshots?.some((s) => s.image === assetPath)) {
      usedIn.push(`Project Screenshots: ${p.name}`);
    }
  }

  for (const s of data.sections) {
    if (s.customImage === assetPath) usedIn.push(`Section: ${s.title}`);
  }

  return usedIn;
}
