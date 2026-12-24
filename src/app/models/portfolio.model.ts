export type Locale = 'fr' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';

export type SkillId =
  | 'java'
  | 'typescript'
  | 'kotlin'
  | 'csharp'
  | 'python'
  | 'spring-boot'
  | 'angular'
  | 'vue'
  | 'nuxt'
  | 'nextjs'
  | 'android'
  | 'tailwind'
  | 'kubernetes'
  | 'docker';

export interface SkillItem {
  id: SkillId;
  label: string;
}

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface ProjectItem {
  id: string;
  cardTitle: LocalizedText;
  modalTitle: string;
  cardStack: string;
  modalStack: string;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  url: string | null;
}

export interface ResolvedProject {
  id: string;
  cardTitle: string;
  modalTitle: string;
  cardStack: string;
  modalStack: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  imageAlt: string;
  url: string | null;
}

export interface PortfolioTranslations {
  pageTitle: string;
  langSelectorLabel: string;
  themeSelectorLabel: string;
  themeLabels: Record<ThemeMode, string>;
  downloadCv: string;
  cvDownloaded: string;
  whatsappLabel: string;
  whatsappAriaLabel: string;
  portraitAlt: string;
  nameUpper: string;
  roleTitle: string;
  tagline: string;
  location: string;
  languagesHeading: string;
  technologiesHeading: string;
  projectsHeading: string;
  moreDetails: string;
  visit: string;
  close: string;
  closeBackdropLabel: string;
  copyright: string;
}
