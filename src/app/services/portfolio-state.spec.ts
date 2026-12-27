import {TestBed} from '@angular/core/testing';
import {PORTFOLIO_PROJECTS} from '../data/portfolio.data';
import {PortfolioState} from './portfolio-state';

describe('PortfolioState extensibility', () => {
  let state: PortfolioState;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({});
    state = TestBed.inject(PortfolioState);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('adds a new project with registered and custom tools', () => {
    const initialCount = state.projects().length;

    const saved = state.saveProject({
      title: 'FleetTrack',
      category: 'mobile',
      year: 2026,
      tools: ['kotlin', 'android'],
      extraTools: ['Firebase', 'Room', 'kotlin'],
      shortDescriptionFr: 'Suivi GPS de flotte mobile',
      shortDescriptionEn: '',
      fullDescriptionFr: '',
      fullDescriptionEn: '',
      image: '',
      url: 'https://fleettrack.example.com',
      repoUrl: 'https://github.com/bendevtech16/fleettrack',
    });

    expect(saved).not.toBeNull();
    expect(state.projects().length).toBe(initialCount + 1);
    expect(state.projects()[0].id).toBe('fleettrack');
    expect(saved?.tools).toEqual(['kotlin', 'android']);
    expect(saved?.extraTools).toEqual(['Firebase', 'Room']);
    expect(saved?.shortDescription).toBe('Suivi GPS de flotte mobile');
    expect(saved?.isCustom).toBe(true);
  });

  it('filters dynamically by category and tool', () => {
    state.saveProject({
      title: 'ApiBridge',
      category: 'api',
      year: 2026,
      tools: ['java', 'spring-boot'],
      extraTools: ['Redis'],
      shortDescriptionFr: 'Passerelle API haute performance',
      shortDescriptionEn: 'High-performance API gateway',
      fullDescriptionFr: '',
      fullDescriptionEn: '',
      image: '',
      url: null,
      repoUrl: null,
    });

    state.setCategoryFilter('api');
    expect(state.filteredProjects().length).toBe(1);
    expect(state.filteredProjects()[0].title).toBe('ApiBridge');

    state.setToolFilter('redis');
    expect(state.filteredProjects().length).toBe(1);

    state.setToolFilter('docker');
    expect(state.filteredProjects().length).toBe(0);

    state.resetFilters();
    expect(state.hasActiveFilters()).toBe(false);
    expect(state.filteredProjects().length).toBe(PORTFOLIO_PROJECTS.length + 1);
  });

  it('deletes a custom project and clears invalidated filters', () => {
    const saved = state.saveProject({
      title: 'DataPulse',
      category: 'data',
      year: 2026,
      tools: ['python'],
      extraTools: ['DuckDB'],
      shortDescriptionFr: 'Pipeline analytique léger',
      shortDescriptionEn: 'Lightweight analytics pipeline',
      fullDescriptionFr: '',
      fullDescriptionEn: '',
      image: '',
      url: null,
      repoUrl: null,
    });

    expect(saved).not.toBeNull();
    state.setCategoryFilter('data');
    state.setToolFilter('duckdb');
    expect(state.filteredProjects().length).toBe(1);

    state.deleteCustomProject(saved!.id);

    expect(state.hasCustomProjects()).toBe(false);
    expect(state.activeCategoryFilter()).toBe('all');
    expect(state.activeToolFilter()).toBe('all');
  });

  it('validates JSON import payloads strictly', () => {
    expect(state.importProjectsJson('not valid json')).toBe(-1);
    expect(state.importProjectsJson(JSON.stringify({projects: []}))).toBe(-1);
    expect(
      state.importProjectsJson(JSON.stringify([{title: 'Missing id'}])),
    ).toBe(-1);

    const validPayload = JSON.stringify({
      version: 1,
      projects: [
        {
          id: 'site-guard',
          title: 'SiteGuard',
          category: 'web',
          year: 2026,
          tools: ['angular', 'tailwind', 'GraphQL'],
          shortDescription: {
            fr: 'Portail de sécurité chantier',
            en: 'Construction safety portal',
          },
          fullDescription: {
            fr: 'Suivi HSE complet sur le terrain.',
            en: 'Complete field HSE tracking.',
          },
          image: '/assets/images/siteguard.jpg',
          url: 'https://siteguard.example.com',
          repoUrl: 'javascript:alert(1)',
        },
      ],
    });

    const imported = state.importProjectsJson(validPayload);
    expect(imported).toBe(1);

    const project = state.projects().find((item) => item.id === 'site-guard');
    expect(project).toBeDefined();
    expect(project?.tools).toEqual(['angular', 'tailwind']);
    expect(project?.extraTools).toEqual(['GraphQL']);
    // Unsafe protocol must be stripped by sanitizer
    expect(project?.repoUrl).toBeNull();
  });
});
