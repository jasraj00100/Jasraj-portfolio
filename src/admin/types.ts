export type AdminNavId =
  | 'dashboard'
  | 'profile'
  | 'about'
  | 'media'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'education'
  | 'resume'
  | 'social'
  | 'sections'
  | 'settings';

export type AuthMode = 'github-pat' | 'github-oauth' | 'local-dev';

export type AdminSession = {
  mode: AuthMode;
  token?: string;
  login: string;
  name?: string;
  avatarUrl?: string;
  owner: string;
  repo: string;
  branch: string;
};

export type PendingFileOp = {
  /** Repo-relative path, e.g. "public/uploads/my-img.webp" or "public/resume.pdf" */
  repoPath: string;
  /** Public URL path used in portfolio.json, e.g. "./uploads/my-img.webp" */
  publicPath: string;
  action: 'upload' | 'delete';
  base64?: string;
  previewDataUrl?: string;
  mimeType?: string;
  size?: number;
};

export type PublishStatus = 'idle' | 'draft' | 'publishing' | 'published' | 'failed';
