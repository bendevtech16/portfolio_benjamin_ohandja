import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {PortfolioState} from '../../services/portfolio-state';

@Component({
  selector: 'app-projects-grid',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="flex flex-col gap-gutter-md md:gap-gutter-lg">
      <h2
        class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
      >
        {{ state.t().projectsHeading }}
      </h2>

      <div
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch"
      >
        @for (project of state.projects(); track project.id) {
          <article
            class="group flex flex-col h-full bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[4px_4px_0px_0px_#111111] dark:shadow-[4px_4px_0px_0px_#000000] transition-transform duration-state-change hover:-translate-x-[1px] hover:-translate-y-[1px]"
          >
            <button
              type="button"
              (click)="openDetails(project.id)"
              [attr.aria-label]="project.modalTitle + ' — ' + state.t().moreDetails"
              class="block aspect-video w-full overflow-hidden border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container-low cursor-pointer text-left"
            >
              @if (!hasImageError(project.id)) {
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
                    project.modalTitle
                  }}</span>
                </div>
              }
            </button>

            <div class="p-gutter-md flex flex-col flex-1 gap-gutter-sm">
              <header>
                <h3
                  class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ project.cardTitle }}
                </h3>
                <p
                  class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-gutter-xs"
                >
                  {{ project.cardStack }}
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
    </section>
  `,
})
export class ProjectsGrid {
  readonly state = inject(PortfolioState);
  private readonly failedImages = signal<Record<string, boolean>>({});

  openDetails(projectId: string): void {
    this.state.openProject(projectId);
  }

  hasImageError(projectId: string): boolean {
    return this.failedImages()[projectId] === true;
  }

  markImageError(projectId: string): void {
    this.failedImages.update((current) => ({...current, [projectId]: true}));
  }
}
