import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {PORTFOLIO_PROJECTS, TRANSLATIONS} from '../data/portfolio.data';
import {
  HERO_LANGUAGES,
  HERO_TECHNOLOGIES,
  TOOL_REGISTRY,
  getToolLabel,
} from '../data/tools.registry';
import {
  Locale,
  ProjectCategory,
  ProjectDraftInput,
  ProjectItem,
  ProjectToolRef,
  ResolvedProject,
  ThemeMode,
} from '../models/portfolio.model';
import {ProjectRepository} from './project-repository';

const LANG_STORAGE_KEY = 'bo-portfolio-lang';
const THEME_STORAGE_KEY = 'bo-portfolio-theme';

export interface ToolFilterOption {
  key: string;
  label: string;
  count: number;
}

@Injectable({providedIn: 'root'})
export class PortfolioState {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly repository = inject(ProjectRepository);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly locale = signal<Locale>('fr');
  readonly themeMode = signal<ThemeMode>('light');

  readonly selectedProjectId = signal<string | null>(null);
  readonly editorOpen = signal(false);
  readonly editingProjectId = signal<string | null>(null);

  readonly activeCategoryFilter = signal<ProjectCategory | 'all'>('all');
  readonly activeToolFilter = signal<string>('all');

  private readonly customProjects = signal<ProjectItem[]>([]);

  readonly t = computed(() => TRANSLATIONS[this.locale()]);
  readonly heroLanguages = HERO_LANGUAGES;
  readonly heroTechnologies = HERO_TECHNOLOGIES;
  readonly toolRegistry = TOOL_REGISTRY;

  readonly hasCustomProjects = computed(() => this.customProjects().length > 0);

  readonly rawProjects = computed<ProjectItem[]>(() =>
    this.repository.mergeProjects(this.customProjects()),
  );

  readonly projects = computed<ResolvedProject[]>(() => {
    const lang = this.locale();
    const translations = TRANSLATIONS[lang];
    return this.rawProjects().map((project) => {
      const categoryLabel = translations.categoryLabels[project.category];
      const toolRefs: ProjectToolRef[] = [
        ...project.tools.map((toolId) => ({
          id: toolId,
          label: getToolLabel(toolId),
          isRegistered: true,
        })),
        ...(project.extraTools ?? []).map((label) => ({
          id: label.toLowerCase(),
          label,
          isRegistered: false,
        })),
      ];

      return {
        id: project.id,
        title: project.title,
        cardTitle: `${project.title} ( ${categoryLabel} )`,
        category: project.category,
        categoryLabel,
        year: project.year,
        tools: project.tools,
        extraTools: project.extraTools ?? [],
        toolRefs,
        stackLabel: toolRefs.map((ref) => ref.label).join(', '),
        shortDescription: project.shortDescription[lang],
        fullDescription: project.fullDescription[lang],
        image: project.image,
        imageAlt: project.imageAlt?.[lang] ?? project.title,
        url: project.url,
        repoUrl: project.repoUrl ?? null,
        isCustom: project.source === 'custom',
      };
    });
  });

  readonly availableCategories = computed<ProjectCategory[]>(() => {
    const present = new Set(this.projects().map((project) => project.category));
    return Array.from(present);
  });

  readonly availableToolFilters = computed<ToolFilterOption[]>(() => {
    const counts = new Map<string, {label: string; count: number}>();
    for (const project of this.projects()) {
      const seenInProject = new Set<string>();
      for (const tool of project.toolRefs) {
        const key = tool.id.toLowerCase();
        if (seenInProject.has(key)) {
          continue;
        }
        seenInProject.add(key);
        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(key, {label: tool.label, count: 1});
        }
      }
    }
    return Array.from(counts.entries())
      .map(([key, value]) => ({key, label: value.label, count: value.count}))
      .sort(
        (a, b) => b.count - a.count || a.label.localeCompare(b.label),
      );
  });

  readonly hasActiveFilters = computed(
    () =>
      this.activeCategoryFilter() !== 'all' ||
      this.activeToolFilter() !== 'all',
  );

  readonly filteredProjects = computed<ResolvedProject[]>(() => {
    const category = this.activeCategoryFilter();
    const tool = this.activeToolFilter();

    return this.projects().filter((project) => {
      if (category !== 'all' && project.category !== category) {
        return false;
      }
      if (
        tool !== 'all' &&
        !project.toolRefs.some((ref) => ref.id.toLowerCase() === tool)
      ) {
        return false;
      }
      return true;
    });
  });

  readonly selectedProject = computed<ResolvedProject | null>(() => {
    const id = this.selectedProjectId();
    if (!id) {
      return null;
    }
    return this.projects().find((project) => project.id === id) ?? null;
  });

  readonly editingProject = computed<ProjectItem | null>(() => {
    const id = this.editingProjectId();
    if (!id) {
      return null;
    }
    return this.rawProjects().find((project) => project.id === id) ?? null;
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
      const hasModal = this.selectedProjectId() !== null || this.editorOpen();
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

  setCategoryFilter(category: ProjectCategory | 'all'): void {
    this.activeCategoryFilter.set(category);
  }

  setToolFilter(toolKey: string): void {
    this.activeToolFilter.set(toolKey);
  }

  resetFilters(): void {
    this.activeCategoryFilter.set('all');
    this.activeToolFilter.set('all');
  }

  openProject(projectId: string): void {
    this.editorOpen.set(false);
    this.selectedProjectId.set(projectId);
  }

  closeProject(): void {
    this.selectedProjectId.set(null);
  }

  openNewProjectEditor(): void {
    this.selectedProjectId.set(null);
    this.editingProjectId.set(null);
    this.editorOpen.set(true);
  }

  openEditProjectEditor(projectId: string): void {
    this.selectedProjectId.set(null);
    this.editingProjectId.set(projectId);
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editingProjectId.set(null);
  }

  saveProject(draft: ProjectDraftInput): ResolvedProject | null {
    const existingIds = new Set(this.rawProjects().map((p) => p.id));
    const item = this.repository.buildProjectFromDraft(draft, existingIds);

    this.customProjects.update((current) => {
      const index = current.findIndex((p) => p.id === item.id);
      const next =
        index >= 0
          ? current.map((p, idx) => (idx === index ? item : p))
          : [item, ...current];
      this.repository.saveCustomProjects(next);
      return next;
    });

    this.closeEditor();
    return this.projects().find((p) => p.id === item.id) ?? null;
  }

  deleteCustomProject(projectId: string): void {
    this.customProjects.update((current) => {
      const next = current.filter((p) => p.id !== projectId);
      this.repository.saveCustomProjects(next);
      return next;
    });
    if (this.selectedProjectId() === projectId) {
      this.selectedProjectId.set(null);
    }
    this.ensureFiltersStillValid();
  }

  resetCustomProjects(): void {
    this.customProjects.set([]);
    this.repository.clearCustomProjects();
    this.resetFilters();
  }

  exportProjectsJson(): boolean {
    return this.repository.exportProjectsJson(this.rawProjects());
  }

  getProjectsTypeScriptSnippet(): string {
    return this.repository.formatProjectsAsTypeScript(this.rawProjects());
  }

  importProjectsJson(rawJson: string): number {
    const parsed = this.repository.parseImportJson(rawJson);
    if (!parsed) {
      return -1;
    }

    this.customProjects.update((current) => {
      const byId = new Map(current.map((p) => [p.id, p]));
      for (const project of parsed) {
        byId.set(project.id, project);
      }
      const next = Array.from(byId.values());
      this.repository.saveCustomProjects(next);
      return next;
    });

    return parsed.length;
  }

  isSeedProject(projectId: string): boolean {
    return PORTFOLIO_PROJECTS.some((project) => project.id === projectId);
  }

  private ensureFiltersStillValid(): void {
    const category = this.activeCategoryFilter();
    if (category !== 'all' && !this.availableCategories().includes(category)) {
      this.activeCategoryFilter.set('all');
    }
    const tool = this.activeToolFilter();
    if (
      tool !== 'all' &&
      !this.availableToolFilters().some((option) => option.key === tool)
    ) {
      this.activeToolFilter.set('all');
    }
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
    this.customProjects.set(this.repository.loadCustomProjects());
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
