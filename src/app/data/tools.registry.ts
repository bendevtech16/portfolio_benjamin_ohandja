import {ToolDefinition, ToolId} from '../models/portfolio.model';

/**
 * Single source of truth for every language, framework, and engineering tool.
 * To add a new tool across the entire app (Hero, Projects, Filters, Editor, CV):
 * 1. Add its literal ID to `ToolId` in `src/app/models/portfolio.model.ts`.
 * 2. Append its metadata entry below.
 * 3. Add its SVG vector inside `TechIcon` (`src/app/components/tech-icon/tech-icon.ts`).
 */
export const TOOL_REGISTRY: readonly ToolDefinition[] = [
  // Languages (Hero)
  {id: 'java', label: 'Java', category: 'language', showInHero: true},
  {
    id: 'typescript',
    label: 'TypeScript',
    category: 'language',
    showInHero: true,
  },
  {id: 'kotlin', label: 'Kotlin', category: 'language', showInHero: true},
  {id: 'csharp', label: 'C#', category: 'language', showInHero: true},
  {id: 'python', label: 'Python', category: 'language', showInHero: true},

  // Technologies (Hero)
  {
    id: 'spring-boot',
    label: 'Spring Boot',
    category: 'technology',
    showInHero: true,
  },
  {id: 'angular', label: 'Angular', category: 'technology', showInHero: true},
  {id: 'vue', label: 'Vue', category: 'technology', showInHero: true},
  {id: 'nuxt', label: 'Nuxt', category: 'technology', showInHero: true},
  {id: 'nextjs', label: 'Next.js', category: 'technology', showInHero: true},
  {id: 'android', label: 'Android', category: 'technology', showInHero: true},
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    category: 'technology',
    showInHero: true,
  },
  {
    id: 'kubernetes',
    label: 'Kubernetes',
    category: 'technology',
    showInHero: true,
  },
  {id: 'docker', label: 'Docker', category: 'technology', showInHero: true},

  // Project-level tools (available in project cards, modal, filters & editor)
  {
    id: 'payload-cms',
    label: 'Payload CMS',
    category: 'tool',
    showInHero: false,
  },
  {id: 'kafka', label: 'Kafka', category: 'tool', showInHero: false},
  {id: 'talend', label: 'Talend', category: 'tool', showInHero: false},
  {id: 'power-bi', label: 'Power BI', category: 'tool', showInHero: false},
];

export const TOOL_MAP: ReadonlyMap<ToolId, ToolDefinition> = new Map(
  TOOL_REGISTRY.map((tool) => [tool.id, tool]),
);

export const HERO_LANGUAGES: readonly ToolDefinition[] = TOOL_REGISTRY.filter(
  (tool) => tool.showInHero && tool.category === 'language',
);

export const HERO_TECHNOLOGIES: readonly ToolDefinition[] =
  TOOL_REGISTRY.filter(
    (tool) => tool.showInHero && tool.category === 'technology',
  );

export function isRegisteredToolId(value: string): value is ToolId {
  return TOOL_MAP.has(value as ToolId);
}

export function getToolLabel(toolId: ToolId): string {
  return TOOL_MAP.get(toolId)?.label ?? toolId;
}
