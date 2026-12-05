export type SocialLink = {
  id: string;
  platform: 'email' | 'github' | 'linkedin' | 'website' | 'twitter' | 'other';
  label: string;
  url: string;
  displayText: string;
  visible: boolean;
};

export type AboutFact = {
  id: string;
  label: string;
  value: string;
};

export type SkillItem = {
  id: string;
  name: string;
  category: 'analytics' | 'programming' | 'tools' | string;
  proficiency?: string;
  evidence?: string[] | 'all';
  highlight?: boolean;
};

export type ProjectScreenshot = {
  id: string;
  label: string;
  image: string;
  alt: string;
  caption: string;
};

export type ProjectItem = {
  id: string;
  name: string;
  shortName: string;
  subtitle?: string;
  kind: 'data' | 'software' | 'other';
  category: string;
  featured: boolean;
  published: boolean;
  summary: string;
  tech: string[];
  built: string[];
  findings?: string[];
  operations?: string[];
  roadmap?: string[];
  note?: string;
  repoUrl: string;
  demoUrl?: string;
  pbixUrl?: string;
  thumbnail?: string;
  screenshots?: ProjectScreenshot[];
};

export type ExperienceItem = {
  id: string;
  role: string;
  organization: string;
  type: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description: string;
  achievements: string[];
  visible: boolean;
};

export type EducationItem = {
  id: string;
  school: string;
  degree: string;
  years: string;
  status: string;
  description?: string;
  visible: boolean;
};

export type AchievementItem = {
  id: string;
  place: string;
  title: string;
  detail: string;
};

export type LearningItem = {
  id: string;
  title: string;
  text: string;
};

export type WorkflowStep = {
  id: string;
  title: string;
  text: string;
  tools: string[];
};

export type SectionConfig = {
  id: string;
  type:
    | 'hero'
    | 'about'
    | 'skills'
    | 'workflow'
    | 'projects'
    | 'powerbi'
    | 'experience'
    | 'github'
    | 'achievements'
    | 'learning'
    | 'contact'
    | 'custom';
  navLabel?: string;
  showInNav?: boolean;
  title: string;
  lede?: string;
  visible: boolean;
  customBody?: string;
  customImage?: string;
  customImageAlt?: string;
  customCtaLabel?: string;
  customCtaUrl?: string;
};

export type MediaAsset = {
  id: string;
  filename: string;
  path: string;
  mimeType: string;
  size: number;
  alt: string;
  caption?: string;
  uploadedAt: string;
};

export type PortfolioData = {
  version: number;
  updatedAt: string;
  profile: {
    name: string;
    fullName: string;
    headline: string;
    role: string;
    intro: string;
    location: string;
    email: string;
    avatar: string;
    avatarAlt: string;
    heroTools: string[];
    resumeUrl: string;
    resumeFilename: string;
    showSkillEvidence: boolean;
    githubUser: string;
    githubUrl: string;
    githubHide: string[];
    linkedinUrl: string;
  };
  about: {
    heading: string;
    paragraphs: string[];
    careerObjective: string;
    facts: AboutFact[];
  };
  socialLinks: SocialLink[];
  skills: SkillItem[];
  learningSkills: string[];
  workflow: WorkflowStep[];
  projects: ProjectItem[];
  powerbiShowcase: {
    projectId: string;
    title: string;
    repoUrl: string;
    pbixUrl: string;
    lede: string;
    covers: string[];
    skills: string[];
  };
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  learning: LearningItem[];
  sections: SectionConfig[];
  media: MediaAsset[];
  settings: {
    siteTitle: string;
    metaDescription: string;
    contactLede: string;
    footerNote: string;
    heroPrimaryCtaLabel: string;
    heroContactLabel: string;
  };
};
