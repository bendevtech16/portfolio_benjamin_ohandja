import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {ProjectCategory} from '../../models/portfolio.model';
import {PortfolioState} from '../../services/portfolio-state';
import {TechIcon} from '../tech-icon/tech-icon';

@Component({
  selector: 'app-projects-grid',
  imports: [MatIconModule, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-gutter-md md:gap-gutter-lg">
      <h2
        class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
      >
        {{ state.t().projectsHeading }}
      </h2>

      <!-- Dynamic Filters -->
      <div
        class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-sm border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm"
      >
        <div
          role="group"
          [attr.aria-label]="state.t().filterByCategoryLabel"
          class="flex flex-wrap items-center gap-gutter-xs"
        >
          <button
            type="button"
            [attr.aria-pressed]="state.activeCategoryFilter() === 'all'"
            (click)="setCategory('all')"
            class="px-gutter-sm py-1 font-label text-label-sm border rounded-none cursor-pointer transition-colors duration-state-change whitespace-nowrap"
            [class]="
              state.activeCategoryFilter() === 'all'
                ? 'bg-light-primary text-light-on-primary border-light-outline dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-outline'
                : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            "
          >
            {{ state.t().allCategories }}
          </button>

          @for (cat of state.availableCategories(); track cat) {
            <button
              type="button"
              [attr.aria-pressed]="state.activeCategoryFilter() === cat"
              (click)="setCategory(cat)"
              class="px-gutter-sm py-1 font-label text-label-sm border rounded-none cursor-pointer transition-colors duration-state-change whitespace-nowrap"
              [class]="
                state.activeCategoryFilter() === cat
                  ? 'bg-light-primary text-light-on-primary border-light-outline dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-outline'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:border-light-outline-variant dark:hover:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              "
            >
              {{ state.t().categoryLabels[cat] }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <label for="tool-filter" class="sr-only">{{
            state.t().filterByToolLabel
          }}</label>
          <select
            id="tool-filter"
            [value]="state.activeToolFilter()"
            (change)="onToolFilterChange($event)"
            class="px-gutter-sm py-1 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
          >
            <option value="all">{{ state.t().allTools }}</option>
            @for (tool of state.availableToolFilters(); track tool.key) {
              <option [value]="tool.key">
                {{ tool.label }} ({{ tool.count }})
              </option>
            }
          </select>

          @if (state.hasActiveFilters()) {
            <button
              type="button"
              (click)="resetFilters()"
              class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 transition-opacity duration-state-change cursor-pointer whitespace-nowrap"
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[14px] !w-[14px] !h-[14px] !leading-none"
                >close</mat-icon
              >
              <span>{{ state.t().resetFilters }}</span>
            </button>
          }
        </div>
      </div>

      @if (state.filteredProjects().length > 0) {
        <div
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
        >
          @for (project of state.filteredProjects(); track project.id) {
            <article
              class="group flex flex-col h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[4px_4px_0px_0px_#111111] dark:shadow-[4px_4px_0px_0px_#000000] transition-transform duration-state-change hover:-translate-x-[1px] hover:-translate-y-[1px]"
            >
              <button
                type="button"
                (click)="openDetails(project.id)"
                [attr.aria-label]="project.title + ' — ' + state.t().moreDetails"
                class="block aspect-video w-full overflow-hidden border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container-low cursor-pointer text-left"
              >
                @if (project.image && !hasImageError(project.id)) {
                  <img
                    [src]="project.image"
                    [alt]="project.imageAlt"
                    referrerpolicy="no-referrer"
                    (error)="markImageError(project.id)"
                    class="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-300"
                  />
                } @else {
                  <div
                    class="w-full h-full flex flex-col items-center justify-center gap-1 bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant p-gutter-md"
                  >
                    <mat-icon
                      aria-hidden="true"
                      class="!text-[28px] !w-[28px] !h-[28px]"
                      >terminal</mat-icon
                    >
                    <span class="font-label text-label-sm text-center">{{
                      project.title
                    }}</span>
                  </div>
                }
              </button>

              <div class="p-gutter-md flex flex-col flex-1 gap-gutter-sm">
                <header class="flex flex-col gap-gutter-xs">
                  <h3
                    class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    {{ project.cardTitle }}
                  </h3>

                  @if (project.year) {
                    <p
                      class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    >
                      {{ project.year }}
                    </p>
                  }

                  @if (project.toolRefs.length > 0) {
                    <div
                      class="flex flex-wrap items-center gap-1.5 pt-0.5"
                      [attr.aria-label]="state.t().toolsUsedLabel"
                    >
                      @for (tool of project.toolRefs; track tool.id) {
                        <app-tech-icon
                          [toolId]="tool.id"
                          [label]="tool.label"
                          size="sm"
                        />
                      }
                    </div>
                  }

                  <p
                    class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    {{ project.stackLabel }}
                  </p>
                </header>

                <p
                  class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant flex-1 text-pretty"
                >
                  {{ project.shortDescription }}
                </p>

                <div class="pt-gutter-xs">
                  <button
                    type="button"
                    (click)="openDetails(project.id)"
                    class="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 transition-opacity duration-state-change cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{{ state.t().moreDetails }}</span>
                    <mat-icon
                      aria-hidden="true"
                      class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                      >north_east</mat-icon
                    >
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      } @else {
        <div
          class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container rounded-none p-gutter-lg flex flex-col items-center justify-center gap-gutter-sm text-center"
        >
          <mat-icon
            aria-hidden="true"
            class="!text-[28px] !w-[28px] !h-[28px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            >filter_list_off</mat-icon
          >
          <p
            class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {{ state.t().noProjectsMatch }}
          </p>
          <button
            type="button"
            (click)="resetFilters()"
            class="font-label text-label-md text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 cursor-pointer"
          >
            {{ state.t().resetFilters }}
          </button>
        </div>
      }
    </section>
  `,
})
export class ProjectsGrid {
  readonly state = inject(PortfolioState);
  private readonly failedImages = signal<Record<string, boolean>>({});

  openDetails(projectId: string): void {
    this.state.openProject(projectId);
  }

  setCategory(category: ProjectCategory | 'all'): void {
    this.state.setCategoryFilter(category);
  }

  onToolFilterChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.state.setToolFilter(select.value);
  }

  resetFilters(): void {
    this.state.resetFilters();
  }

  hasImageError(projectId: string): boolean {
    return this.failedImages()[projectId] === true;
  }

  markImageError(projectId: string): void {
    this.failedImages.update((current) => ({...current, [projectId]: true}));
  }
}
