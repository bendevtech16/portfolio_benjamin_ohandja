import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, inject} from '@angular/core';
import {PORTFOLIO_PROJECTS, PROJECT_CATEGORIES} from '../data/portfolio.data';
import {isRegisteredToolId} from '../data/tools.registry';
import {
  ProjectCategory,
  ProjectDraftInput,
  ProjectItem,
  ToolId,
} from '../models/portfolio.model';

const CUSTOM_PROJECTS_STORAGE_KEY = 'bo-portfolio-projects-v1';

/**
 * Handles persistence, runtime schema validation, URL sanitization,
 * and JSON import/export for custom portfolio projects.
 */
@Injectable({providedIn: 'root'})
export class ProjectRepository {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  loadCustomProjects(): ProjectItem[] {
    if (!this.isBrowser) {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(CUSTOM_PROJECTS_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return this.parseProjectsArray(parsed);
    } catch {
      return [];
    }
  }

  saveCustomProjects(projects: readonly ProjectItem[]): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(
        CUSTOM_PROJECTS_STORAGE_KEY,
        JSON.stringify(projects),
      );
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }

  clearCustomProjects(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.removeItem(CUSTOM_PROJECTS_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }

  mergeProjects(customProjects: readonly ProjectItem[]): ProjectItem[] {
    const customMap = new Map(
      customProjects.map((project) => [project.id, project]),
    );
    const seedIds = new Set(PORTFOLIO_PROJECTS.map((project) => project.id));

    const resolvedSeeds = PORTFOLIO_PROJECTS.map(
      (seed) => customMap.get(seed.id) ?? seed,
    );
    const addedProjects = customProjects.filter(
      (project) => !seedIds.has(project.id),
    );

    // Show newly added custom projects first so extensions are immediately visible
    return [...addedProjects, ...resolvedSeeds];
  }

  buildProjectFromDraft(
    draft: ProjectDraftInput,
    existingIds: ReadonlySet<string>,
  ): ProjectItem {
    const title = draft.title.trim();
    const id = draft.id?.trim() || this.createUniqueSlug(title, existingIds);
    const shortFr = draft.shortDescriptionFr.trim();
    const shortEn = draft.shortDescriptionEn.trim() || shortFr;
    const fullFr = draft.fullDescriptionFr.trim() || shortFr;
    const fullEn = draft.fullDescriptionEn.trim() || fullFr;

    const cleanTools = Array.from(
      new Set(draft.tools.filter((tool): tool is ToolId => isRegisteredToolId(tool))),
    );
    const cleanExtraTools = this.normalizeExtraTools(draft.extraTools, cleanTools);

    return {
      id,
      title,
      category: draft.category,
      year:
        draft.year && Number.isFinite(draft.year)
          ? Math.trunc(draft.year)
          : undefined,
      tools: cleanTools,
      extraTools: cleanExtraTools.length > 0 ? cleanExtraTools : undefined,
      shortDescription: {fr: shortFr, en: shortEn},
      fullDescription: {fr: fullFr, en: fullEn},
      image: this.sanitizeImageUrl(draft.image),
      imageAlt: {
        fr: `${title} — Aperçu`,
        en: `${title} — Preview`,
      },
      url: this.sanitizeExternalUrl(draft.url),
      repoUrl: this.sanitizeExternalUrl(draft.repoUrl),
      source: 'custom',
    };
  }

  parseImportJson(rawJson: string): ProjectItem[] | null {
    try {
      const parsed: unknown = JSON.parse(rawJson);
      const list = Array.isArray(parsed)
        ? parsed
        : this.isRecord(parsed) && Array.isArray(parsed['projects'])
          ? parsed['projects']
          : null;
      if (!list) {
        return null;
      }
      const valid = this.parseProjectsArray(list);
      return valid.length > 0 ? valid : null;
    } catch {
      return null;
    }
  }

  exportProjectsJson(projects: readonly ProjectItem[]): boolean {
    if (!this.isBrowser) {
      return false;
    }
    const payload = JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        projects,
      },
      null,
      2,
    );
    const blob = new Blob([payload], {type: 'application/json'});
    const url = URL.createObjectURL(blob);

    const anchor = this.document.createElement('a');
    anchor.href = url;
    anchor.download = 'benjamin-ohandja-projects.json';
    anchor.rel = 'noopener';
    this.document.body.appendChild(anchor);
    anchor.click();
    this.document.body.removeChild(anchor);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  formatProjectsAsTypeScript(projects: readonly ProjectItem[]): string {
    const clean = projects.map((project) => ({
      ...project,
      source: 'seed' as const,
    }));
    const serialized = JSON.stringify(clean, null, 2);
    return `export const PORTFOLIO_PROJECTS: readonly ProjectItem[] = ${serialized};`;
  }

  isValidOptionalUrl(value: string | null | undefined): boolean {
    const trimmed = (value ?? '').trim();
    if (!trimmed) {
      return true;
    }
    if (trimmed.startsWith('/')) {
      return !trimmed.startsWith('//');
    }
    if (trimmed.startsWith('data:image/')) {
      return true;
    }
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  private parseProjectsArray(input: unknown): ProjectItem[] {
    if (!Array.isArray(input)) {
      return [];
    }
    const result: ProjectItem[] = [];
    for (const candidate of input) {
      const validated = this.validateProjectItem(candidate);
      if (validated) {
        result.push(validated);
      }
    }
    return result;
  }

  private validateProjectItem(input: unknown): ProjectItem | null {
    if (!this.isRecord(input)) {
      return null;
    }
    const id = typeof input['id'] === 'string' ? input['id'].trim() : '';
    const title =
      typeof input['title'] === 'string' ? input['title'].trim() : '';
    if (!id || !title) {
      return null;
    }

    const rawCategory = input['category'];
    const category: ProjectCategory =
      typeof rawCategory === 'string' &&
      PROJECT_CATEGORIES.includes(rawCategory as ProjectCategory)
        ? (rawCategory as ProjectCategory)
        : 'other';

    const rawShort = input['shortDescription'];
    const rawFull = input['fullDescription'];
    const shortFr = this.readLocalizedString(rawShort, 'fr');
    const shortEn = this.readLocalizedString(rawShort, 'en') || shortFr;
    const fullFr = this.readLocalizedString(rawFull, 'fr') || shortFr;
    const fullEn = this.readLocalizedString(rawFull, 'en') || fullFr;
    if (!shortFr) {
      return null;
    }

    const rawTools = Array.isArray(input['tools']) ? input['tools'] : [];
    const tools: ToolId[] = [];
    const fallbackExtra: string[] = [];

    for (const item of rawTools) {
      if (typeof item !== 'string') {
        continue;
      }
      const trimmed = item.trim();
      if (!trimmed) {
        continue;
      }
      if (isRegisteredToolId(trimmed)) {
        if (!tools.includes(trimmed)) {
          tools.push(trimmed);
        }
      } else {
        fallbackExtra.push(trimmed);
      }
    }

    const rawExtra = Array.isArray(input['extraTools'])
      ? input['extraTools'].filter((x): x is string => typeof x === 'string')
      : [];
    const extraTools = this.normalizeExtraTools(
      [...fallbackExtra, ...rawExtra],
      tools,
    );

    const rawYear = input['year'];
    const year =
      typeof rawYear === 'number' && Number.isFinite(rawYear)
        ? Math.trunc(rawYear)
        : undefined;

    return {
      id,
      title,
      category,
      year,
      tools,
      extraTools: extraTools.length > 0 ? extraTools : undefined,
      shortDescription: {fr: shortFr, en: shortEn},
      fullDescription: {fr: fullFr, en: fullEn},
      image: this.sanitizeImageUrl(
        typeof input['image'] === 'string' ? input['image'] : '',
      ),
      imageAlt: {
        fr: this.readLocalizedString(input['imageAlt'], 'fr') || `${title} — Aperçu`,
        en: this.readLocalizedString(input['imageAlt'], 'en') || `${title} — Preview`,
      },
      url: this.sanitizeExternalUrl(
        typeof input['url'] === 'string' ? input['url'] : null,
      ),
      repoUrl: this.sanitizeExternalUrl(
        typeof input['repoUrl'] === 'string' ? input['repoUrl'] : null,
      ),
      source: 'custom',
    };
  }

  private normalizeExtraTools(
    extraTools: readonly string[],
    registeredIds: readonly ToolId[],
  ): string[] {
    const seen = new Set<string>(registeredIds);
    const cleaned: string[] = [];
    for (const tool of extraTools) {
      const trimmed = tool.trim();
      const key = trimmed.toLowerCase();
      if (!trimmed || seen.has(key)) {
        continue;
      }
      seen.add(key);
      cleaned.push(trimmed);
    }
    return cleaned;
  }

  private sanitizeExternalUrl(raw: string | null | undefined): string | null {
    const trimmed = (raw ?? '').trim();
    if (!trimmed) {
      return null;
    }
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.toString()
        : null;
    } catch {
      return null;
    }
  }

  private sanitizeImageUrl(raw: string | null | undefined): string {
    const trimmed = (raw ?? '').trim();
    if (!trimmed) {
      return '';
    }
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    if (trimmed.startsWith('data:image/')) {
      return trimmed;
    }
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:'
        ? parsed.toString()
        : '';
    } catch {
      return '';
    }
  }

  private createUniqueSlug(
    title: string,
    existingIds: ReadonlySet<string>,
  ): string {
    const base =
      title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'project';

    let candidate = base;
    let suffix = 2;
    while (existingIds.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    return candidate;
  }

  private readLocalizedString(value: unknown, key: 'fr' | 'en'): string {
    if (typeof value === 'string') {
      return value.trim();
    }
    if (this.isRecord(value) && typeof value[key] === 'string') {
      return value[key].trim();
    }
    return '';
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }
}
