export type Locale = 'fr' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';

export type ToolCategory = 'language' | 'technology' | 'tool';

export type ProjectCategory =
  | 'web'
  | 'mobile'
  | 'data'
  | 'api'
  | 'other';

export type ToolId =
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
  | 'docker'
  | 'payload-cms'
  | 'kafka'
  | 'talend'
  | 'power-bi';

export interface ToolDefinition {
  id: ToolId;
  label: string;
  category: ToolCategory;
  /** Controls whether the tool appears in the Hero stack showcase */
  showInHero: boolean;
}

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface ProjectToolRef {
  id: string;
  label: string;
  isRegistered: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year?: number;
  tools: readonly ToolId[];
  /** Additional tool labels not yet declared in TOOL_REGISTRY */
  extraTools?: readonly string[];
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  image: string;
  imageAlt?: LocalizedText;
  url: string | null;
  repoUrl?: string | null;
  source?: 'seed' | 'custom';
}

export interface ProjectDraftInput {
  id?: string;
  title: string;
  category: ProjectCategory;
  year?: number | null;
  tools: ToolId[];
  extraTools: string[];
  shortDescriptionFr: string;
  shortDescriptionEn: string;
  fullDescriptionFr: string;
  fullDescriptionEn: string;
  image: string;
  url: string | null;
  repoUrl: string | null;
}

export interface ResolvedProject {
  id: string;
  title: string;
  cardTitle: string;
  category: ProjectCategory;
  categoryLabel: string;
  year?: number;
  tools: readonly ToolId[];
  extraTools: readonly string[];
  toolRefs: readonly ProjectToolRef[];
  stackLabel: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  imageAlt: string;
  url: string | null;
  repoUrl: string | null;
  isCustom: boolean;
}

export interface PortfolioTranslations {
  pageTitle: string;
  langSelectorLabel: string;
  themeSelectorLabel: string;
  themeLabels: Record<ThemeMode, string>;
  downloadCv: string;
  cvDownloaded: string;
  cvUnavailable: string;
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
  allCategories: string;
  categoryLabels: Record<ProjectCategory, string>;
  filterByCategoryLabel: string;
  filterByToolLabel: string;
  allTools: string;
  resetFilters: string;
  noProjectsMatch: string;
  addProject: string;
  editProject: string;
  deleteProject: string;
  confirmDelete: string;
  cancel: string;
  moreDetails: string;
  toolsUsedLabel: string;
  visit: string;
  sourceCode: string;
  close: string;
  closeBackdropLabel: string;
  customBadge: string;
  editor: {
    createTitle: string;
    editTitle: string;
    titleLabel: string;
    titlePlaceholder: string;
    categoryLabel: string;
    yearLabel: string;
    shortDescFrLabel: string;
    shortDescEnLabel: string;
    fullDescFrLabel: string;
    fullDescEnLabel: string;
    optionalEnHint: string;
    toolsLabel: string;
    extraToolLabel: string;
    extraToolPlaceholder: string;
    addTool: string;
    removeToolLabel: string;
    imageUrlLabel: string;
    imageUploadLabel: string;
    urlLabel: string;
    repoUrlLabel: string;
    save: string;
    exportJson: string;
    importJson: string;
    exportedSuccess: string;
    importedSuccess: string;
    importError: string;
    validationRequired: string;
    validationUrl: string;
    resetCustomData: string;
  };
  copyright: string;
}
