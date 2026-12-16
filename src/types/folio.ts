export type ResumeTemplateId = "classic" | "minimal" | "corporate" | "creative" | "tech";
export type PortfolioTemplateId = "editorial-light" | "obsidian-studio" | "bento-grid" | "swiss-mono";
export type LlmPreference = "auto" | "gemini" | "groq";

export type ResumeSectionType =
  | "summary"
  | "experience"
  | "education"
  | "courses"
  | "skills"
  | "languages"
  | "projects"
  | "recommendations"
  | "custom";

export interface CustomSectionItem {
  id: string;
  heading: string;
  subheading?: string;
  period?: string;
  description: string;
}

export interface SectionConfig {
  id: string;
  type: ResumeSectionType;
  title: string;
  visible: boolean;
  order: number;
  columnHint?: "main" | "side";
  customItems?: CustomSectionItem[];
}

export interface PhotoConfig {
  dataUrl: string | null;
  shape: "circle" | "rounded" | "rect";
  zoom: number;
  offsetX: number;
  offsetY: number;
  visible: boolean;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export interface PersonalInfo {
  fullName: string;
  targetRole: string;
  grade?: string;
  birthDateOrAge?: string;
  city: string;
  workFormat: "office" | "hybrid" | "remote" | "any";
  relocationReady: boolean;
  email: string;
  phone: string;
  website?: string;
  socials: SocialLinkItem[];
  photo: PhotoConfig;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string[];
  achievements: string[];
  stack: string[];
  visible: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  description?: string;
  visible: boolean;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  year: string;
  credentialUrl?: string;
  visible: boolean;
}

export interface SkillTag {
  id: string;
  name: string;
  level?: 1 | 2 | 3 | 4 | 5;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: SkillTag[];
}

export interface LanguageItem {
  id: string;
  language: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "Native";
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  period: string;
  description: string;
  stack: string[];
  demoUrl?: string;
  repoUrl?: string;
  coverImageDataUrl?: string | null;
  visible: boolean;
}

export interface RecommendationItem {
  id: string;
  authorName: string;
  authorRole: string;
  company: string;
  contact?: string;
  quote: string;
  visible: boolean;
}

export interface ResumeDocument {
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  courses: CourseItem[];
  skills: SkillGroup[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  recommendations: RecommendationItem[];
  sections: SectionConfig[];
}

export type FontPairId =
  | "manrope-ibm"
  | "ptserif-manrope"
  | "lora-golos"
  | "ibm-mono"
  | "onest-mono";

export interface ResumeThemeConfig {
  templateId: ResumeTemplateId;
  primaryColor: string;
  accentColor: string;
  textColor: string;
  mutedColor: string;
  pageBackground: string;
  fontPairId: FontPairId;
  baseFontSizePt: number;
  headingScale: number;
  lineHeight: number;
  pagePaddingMm: number;
  sectionGapPx: number;
}

export interface VacancyHighlight {
  id: string;
  sectionType: ResumeSectionType;
  itemId?: string;
  field: "summary" | "responsibilities" | "achievements" | "skills" | "targetRole" | "projects";
  matchedText: string;
  requirementRef: string;
  kind: "skill" | "experience" | "role";
}

export interface VacancyAnalysisResult {
  vacancyTitle: string;
  matchPercent: number;
  categoryScores: {
    hardSkills: number;
    experience: number;
    roleAndGrade: number;
    atsKeywords: number;
  };
  matchedRequirements: Array<{ requirement: string; evidence: string }>;
  missingSkills: string[];
  niceToHaveMissing: string[];
  atsRecommendations: string[];
  highlights: VacancyHighlight[];
  analyzedAt: string;
}

export interface AiDiffFieldChange {
  id: string;
  label: string;
  path: string;
  before: string;
  after: string;
  accepted: boolean;
}

export interface AiDiffProposal {
  id: string;
  actionTitle: string;
  summaryNote?: string;
  changes: AiDiffFieldChange[];
  clarificationQuestions?: string[];
  providerLabel: string;
}

export type PortfolioSectionId =
  | "hero"
  | "about"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "recommendations"
  | "contacts";

export interface PortfolioConfig {
  templateId: PortfolioTemplateId;
  accentColor: string;
  fontPairId: FontPairId;
  animationLevel: "none" | "subtle" | "editorial";
  heroEyebrow?: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  showDownloadCvButton: boolean;
  sections: Array<{
    id: PortfolioSectionId;
    title: string;
    visible: boolean;
    order: number;
  }>;
}

export interface ResumeSnapshot {
  id: string;
  projectId: string;
  label: string;
  trigger: "manual" | "ai_before" | "autosave";
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  createdAt: string;
}

export interface AiLogEntry {
  id: string;
  projectId: string;
  action: string;
  provider: "gemini" | "groq" | "local";
  model: string;
  summary: string;
  createdAt: string;
}

export interface ResumeProject {
  id: string;
  title: string;
  kind: "base" | "tailored";
  parentProjectId: string | null;
  vacancyMeta?: {
    company: string;
    position: string;
    vacancyText: string;
    lastAnalysis?: VacancyAnalysisResult;
  };
  document: ResumeDocument;
  theme: ResumeThemeConfig;
  portfolio: PortfolioConfig;
  publishedSlug?: string | null;
  publishedManageToken?: string | null;
  coverLetter?: string;
  createdAt: string;
  updatedAt: string;
}
