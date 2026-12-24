import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  PORTFOLIO_PROJECTS,
  TRANSLATIONS,
} from '../data/portfolio.data';
import {
  Locale,
  ResolvedProject,
  ThemeMode,
} from '../models/portfolio.model';

const LANG_STORAGE_KEY = 'bo-portfolio-lang';
const THEME_STORAGE_KEY = 'bo-portfolio-theme';

@Injectable({providedIn: 'root'})
export class PortfolioState {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly locale = signal<Locale>('fr');
  readonly themeMode = signal<ThemeMode>('light');
  readonly selectedProjectId = signal<string | null>(null);

  readonly t = computed(() => TRANSLATIONS[this.locale()]);

  readonly projects = computed<ResolvedProject[]>(() => {
    const lang = this.locale();
    return PORTFOLIO_PROJECTS.map((project) => ({
      id: project.id,
      cardTitle: project.cardTitle[lang],
      modalTitle: project.modalTitle,
      cardStack: project.cardStack,
      modalStack: project.modalStack,
      shortDescription: project.shortDescription[lang],
      fullDescription: project.fullDescription[lang],
      image: project.image,
      imageAlt: project.imageAlt[lang],
      url: project.url,
    }));
  });

  readonly selectedProject = computed<ResolvedProject | null>(() => {
    const id = this.selectedProjectId();
    if (!id) {
      return null;
    }
    return this.projects().find((project) => project.id === id) ?? null;
  });

  private mediaQueryListener: ((event: MediaQueryListEvent) => void) | null =
    null;

  constructor() {
    if (this.isBrowser) {
      this.hydrateFromStorage();
      this.listenToSystemTheme();
    }

    effect(() => {
      const lang = this.locale();
      const title = TRANSLATIONS[lang].pageTitle;
      if (this.isBrowser) {
        this.document.documentElement.lang = lang;
        this.document.title = title;
        try {
          window.localStorage.setItem(LANG_STORAGE_KEY, lang);
        } catch {
          // Ignore storage quota or sandbox restrictions
        }
      }
    });

    effect(() => {
      const mode = this.themeMode();
      if (this.isBrowser) {
        this.applyThemeToDom(mode);
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, mode);
        } catch {
          // Ignore storage quota or sandbox restrictions
        }
      }
    });

    effect(() => {
      const hasModal = this.selectedProjectId() !== null;
      if (this.isBrowser) {
        this.document.body.style.overflow = hasModal ? 'hidden' : '';
      }
    });
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
  }

  setThemeMode(mode: ThemeMode): void {
    this.themeMode.set(mode);
  }

  openProject(projectId: string): void {
    this.selectedProjectId.set(projectId);
  }

  closeProject(): void {
    this.selectedProjectId.set(null);
  }

  private hydrateFromStorage(): void {
    try {
      const storedLang = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (storedLang === 'fr' || storedLang === 'en') {
        this.locale.set(storedLang);
      }
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (
        storedTheme === 'light' ||
        storedTheme === 'dark' ||
        storedTheme === 'system'
      ) {
        this.themeMode.set(storedTheme);
      }
    } catch {
      // Ignore storage access errors
    }
  }

  private applyThemeToDom(mode: ThemeMode): void {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    this.document.documentElement.classList.toggle('dark', isDark);
  }

  private listenToSystemTheme(): void {
    if (!window.matchMedia) {
      return;
    }
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    this.mediaQueryListener = () => {
      if (this.themeMode() === 'system') {
        this.applyThemeToDom('system');
      }
    };
    mediaQuery.addEventListener('change', this.mediaQueryListener);
  }
}
