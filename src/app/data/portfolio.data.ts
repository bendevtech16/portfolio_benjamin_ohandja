import {
  Locale,
  PortfolioTranslations,
  ProjectItem,
  SkillItem,
} from '../models/portfolio.model';

export const PROFILE_INFO = {
  fullName: 'Benjamin Ohandja',
  email: 'bohandja16@gmail.com',
  phoneDisplay: '+237 695 25 41 82',
  phoneHref: 'tel:+237695254182',
  linkedinUrl: 'https://linkedin.com',
  githubUrl: 'https://github.com/bendevtech16',
  whatsappUrl: 'https://wa.me/237695254182',
  portraitUrl: '/assets/aistudio/PROFIL__2__52add8d3.jpeg',
} as const;

export const PROGRAMMING_LANGUAGES: readonly SkillItem[] = [
  {id: 'java', label: 'Java'},
  {id: 'typescript', label: 'TypeScript'},
  {id: 'kotlin', label: 'Kotlin'},
  {id: 'csharp', label: 'C#'},
  {id: 'python', label: 'Python'},
];

export const TECHNOLOGIES: readonly SkillItem[] = [
  {id: 'spring-boot', label: 'Spring Boot'},
  {id: 'angular', label: 'Angular'},
  {id: 'vue', label: 'Vue'},
  {id: 'nuxt', label: 'Nuxt'},
  {id: 'nextjs', label: 'Next.js'},
  {id: 'android', label: 'Android'},
  {id: 'tailwind', label: 'Tailwind CSS'},
  {id: 'kubernetes', label: 'Kubernetes'},
  {id: 'docker', label: 'Docker'},
];

export const PORTFOLIO_PROJECTS: readonly ProjectItem[] = [
  {
    id: 'dipco',
    cardTitle: {
      fr: 'DiPCo ( Web )',
      en: 'DiPCo ( Web )',
    },
    modalTitle: 'DiPCo',
    cardStack: 'Next.js, Payload CMS, Docker',
    modalStack: 'NextJs, Payload CMS, Docker',
    shortDescription: {
      fr: "Site d'une agence de mobilité internationale",
      en: 'International mobility agency website',
    },
    fullDescription: {
      fr: 'Site web de DiPCo (Diaspo Placement Consulting), une agence camerounaise de mobilité internationale : cours de langues, accompagnement visa et voyages.',
      en: 'Website for DiPCo (Diaspo Placement Consulting), a Cameroonian international mobility agency: language courses, visa assistance, and travel services.',
    },
    image: '/assets/images/project_dipco_1798122340204.jpg',
    imageAlt: {
      fr: 'DiPCo — Aperçu',
      en: 'DiPCo — Preview',
    },
    url: 'https://dipco.example.com',
  },
  {
    id: 'cs-consulting',
    cardTitle: {
      fr: 'CS Consulting ( Web )',
      en: 'CS Consulting ( Web )',
    },
    modalTitle: 'CS Consulting',
    cardStack: 'Payload, Next.js, Docker',
    modalStack: 'Payload, Next.js, Docker',
    shortDescription: {
      fr: "Site d'un cabinet, une page par service",
      en: 'Consulting firm website, one page per service',
    },
    fullDescription: {
      fr: 'Site web institutionnel d’un cabinet de conseil, structuré avec une page dédiée par service et une gestion de contenu modulaire sous Payload CMS.',
      en: 'Corporate website for a consulting firm, structured with a dedicated page per service and modular content management powered by Payload CMS.',
    },
    image: '/assets/images/project_cs_consulting_1798122339695.jpg',
    imageAlt: {
      fr: 'CS Consulting — Aperçu',
      en: 'CS Consulting — Preview',
    },
    url: 'https://csconsulting.example.com',
  },
  {
    id: 'chantierpro',
    cardTitle: {
      fr: 'ChantierPro ( Concept )',
      en: 'ChantierPro ( Concept )',
    },
    modalTitle: 'ChantierPro',
    cardStack: 'Spring Boot, Kafka, Angular',
    modalStack: 'Spring Boot, Kafka, Angular',
    shortDescription: {
      fr: 'Suivi de chantier : équipes, présences, alertes',
      en: 'Site tracking: teams, attendance, alerts',
    },
    fullDescription: {
      fr: 'Application de suivi de chantier en temps réel : gestion des équipes, pointage des présences sur site et alertes automatisées via événements Kafka.',
      en: 'Real-time construction site tracking application: team management, on-site attendance logging, and automated alerts powered by Kafka events.',
    },
    image: '/assets/images/project_chantierpro_1798122340226.jpg',
    imageAlt: {
      fr: 'ChantierPro — Aperçu',
      en: 'ChantierPro — Preview',
    },
    url: null,
  },
  {
    id: 'btp-insights',
    cardTitle: {
      fr: 'BTP Insights ( Concept )',
      en: 'BTP Insights ( Concept )',
    },
    modalTitle: 'BTP Insights',
    cardStack: 'Talend, Power BI',
    modalStack: 'Talend, Power BI',
    shortDescription: {
      fr: "Tableau de bord des coûts et de l'avancement des chantiers",
      en: 'Dashboard for construction costs and progress',
    },
    fullDescription: {
      fr: 'Tableau de bord décisionnel dédié au pilotage des coûts, des budgets et de l’avancement physique des chantiers, alimenté par des flux ETL Talend.',
      en: 'Business intelligence dashboard for monitoring construction costs, budgets, and physical site progress, fed by Talend ETL pipelines.',
    },
    image: '/assets/images/project_btp_insights_1798122339222.jpg',
    imageAlt: {
      fr: 'BTP Insights — Aperçu',
      en: 'BTP Insights — Preview',
    },
    url: null,
  },
];

export const TRANSLATIONS: Record<Locale, PortfolioTranslations> = {
  fr: {
    pageTitle: 'Benjamin Ohandja — Développeur Logiciel',
    langSelectorLabel: 'Sélecteur de langue',
    themeSelectorLabel: 'Sélecteur de thème',
    themeLabels: {
      light: 'Clair',
      dark: 'Sombre',
      system: 'Système',
    },
    downloadCv: 'Télécharger mon CV',
    cvDownloaded: 'CV téléchargé',
    whatsappLabel: 'WhatsApp',
    whatsappAriaLabel: 'Contacter Benjamin Ohandja sur WhatsApp',
    portraitAlt: 'Portrait de Benjamin Ohandja',
    nameUpper: 'BENJAMIN OHANDJA',
    roleTitle: 'Développeur Logiciel',
    tagline: 'Du génie civil au logiciel : je construis des solutions concrètes.',
    location: 'Yaoundé, Cameroun',
    languagesHeading: 'Langages de programmation',
    technologiesHeading: 'Technologies',
    projectsHeading: 'Quelques projets',
    moreDetails: 'Plus de détails',
    visit: 'Visiter',
    close: 'Fermer',
    closeBackdropLabel: 'Fermer la fenêtre de détail du projet',
    copyright: '© 2026 Benjamin Ohandja',
  },
  en: {
    pageTitle: 'Benjamin Ohandja — Software Developer',
    langSelectorLabel: 'Language selector',
    themeSelectorLabel: 'Theme selector',
    themeLabels: {
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    downloadCv: 'Download CV',
    cvDownloaded: 'CV downloaded',
    whatsappLabel: 'WhatsApp',
    whatsappAriaLabel: 'Contact Benjamin Ohandja on WhatsApp',
    portraitAlt: 'Portrait of Benjamin Ohandja',
    nameUpper: 'BENJAMIN OHANDJA',
    roleTitle: 'Software Developer',
    tagline: 'From civil engineering to software: I build concrete solutions.',
    location: 'Yaoundé, Cameroon',
    languagesHeading: 'Programming languages',
    technologiesHeading: 'Technologies',
    projectsHeading: 'Selected projects',
    moreDetails: 'More details',
    visit: 'Visit',
    close: 'Close',
    closeBackdropLabel: 'Close project detail modal',
    copyright: '© 2026 Benjamin Ohandja',
  },
};
