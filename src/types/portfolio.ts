export type ProjectVisualizerType =
  | 'thermofusion'
  | 'securevault'
  | 'floatchat'
  | 'sar-vision'
  | 'architecture';

export type ProjectStatus = 'Completed' | 'In Progress' | 'Prototype' | 'Research';
export type ExperienceTrack = 'Technical Experience' | 'Community & Leadership';

export interface ProfileData {
  id: string;
  name: string;
  headline: string;
  roleSubtitle: string;
  location: string;
  brandTagline: string;
  heroIntro: string;
  aboutLead: string;
  aboutStory: string;
  email: string;
  avatarUrl: string;
  resumeUrl: string;
  published: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  detailedDescription: string;
  problemStatement: string;
  solution: string;
  contribution: string;
  technicalArchitecture: string;
  techStack: string[];
  features: string[];
  challenges: string[];
  outcomes: string[];
  screenshots: string[];
  visualizerType: ProjectVisualizerType;
  githubUrl: string;
  liveDemoUrl: string;
  status: ProjectStatus;
  year: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SkillCategoryItem {
  id: string;
  name: string;
  description: string;
  published: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SkillItem {
  id: string;
  categoryId: string;
  name: string;
  proficiencyNote: string;
  published: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  track: ExperienceTrack;
  period: string;
  statusLabel: string;
  location: string;
  responsibilities: string[];
  imageUrl?: string;
  imagePosition?: string;
  referenceUrl?: string;
  referenceLabel?: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  specialization: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  description: string;
  logoUrl: string;
  backgroundImageUrl?: string;
  imagePosition?: string;
  published: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  date: string;
  description: string;
  imageUrl: string;
  pdfUrl: string;
  credentialId: string;
  verificationUrl: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: string;
  date: string;
  description: string;
  imageUrl: string;
  pdfUrl: string;
  credentialId: string;
  verificationUrl: string;
  published: boolean;
  featured: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  published: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface MediaItem {
  id: string;
  fileName: string;
  storagePath: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  visibility: 'public' | 'private';
  createdAt?: string;
  createdBy?: string;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  deliveryChannel?: string;
  createdAt?: string;
}

export interface SiteSettingsItem {
  id: string;
  siteTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  contactEnabled: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  collectionName: string;
  documentId: string;
  summary: string;
  actorUid: string;
  actorEmail?: string;
  createdAt?: string;
}

export interface PortfolioBundle {
  profile: ProfileData;
  projects: ProjectItem[];
  skillCategories: SkillCategoryItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
  socialLinks: SocialLinkItem[];
  siteSettings: SiteSettingsItem;
  source: 'firebase' | 'seed';
}
