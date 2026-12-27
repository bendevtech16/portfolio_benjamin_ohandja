import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {PortfolioState} from '../../services/portfolio-state';
import {TechIcon} from '../tech-icon/tech-icon';

@Component({
  selector: 'app-project-modal',
  imports: [MatIconModule, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  styles: `
    @keyframes modal-panel-enter {
      from {
        opacity: 0;
        transform: translateY(8px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    @keyframes modal-backdrop-enter {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .modal-backdrop-anim {
      animation: modal-backdrop-enter 160ms ease-out;
    }

    .modal-panel-anim {
      animation: modal-panel-enter 200ms cubic-bezier(0.2, 0, 0, 1);
    }
  `,
  template: `
    @if (state.selectedProject(); as project) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          type="button"
          [attr.aria-label]="state.t().closeBackdropLabel"
          (click)="close()"
          class="modal-backdrop-anim fixed inset-0 w-full h-full bg-black/45 dark:bg-black/65 cursor-default border-0 p-0"
        ></button>

        <div
          class="modal-panel-anim relative z-10 w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[0_16px_40px_rgba(0,0,0,0.18)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.65)] p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header class="flex flex-col items-center gap-1 text-center">
            <h2
              id="modal-title"
              class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              {{ project.title }}
            </h2>
            <p
              class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-gutter-xs"
            >
              <span>{{ project.categoryLabel }}</span>
              @if (project.year) {
                <span aria-hidden="true">·</span>
                <span>{{ project.year }}</span>
              }
            </p>
          </header>

          <div
            class="aspect-video w-full overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low"
          >
            @if (project.image && !imageFailed()) {
              <img
                [src]="project.image"
                [alt]="project.title"
                referrerpolicy="no-referrer"
                (error)="imageFailed.set(true)"
                class="w-full h-full object-cover"
              />
            } @else {
              <div
                class="w-full h-full flex flex-col items-center justify-center gap-1 bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant p-gutter-md"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[32px] !w-[32px] !h-[32px]"
                  >terminal</mat-icon
                >
                <span class="font-label text-label-sm">{{
                  project.title
                }}</span>
              </div>
            }
          </div>

          @if (project.toolRefs.length > 0) {
            <div class="flex flex-col gap-gutter-xs">
              <h3
                class="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {{ state.t().toolsUsedLabel }}
              </h3>
              <ul
                class="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs"
              >
                @for (tool of project.toolRefs; track tool.id) {
                  <li
                    class="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    <app-tech-icon
                      [toolId]="tool.id"
                      [label]="tool.label"
                      size="sm"
                      [showTooltip]="false"
                      [zoomOnHover]="false"
                    />
                    <span>{{ tool.label }}</span>
                  </li>
                }
              </ul>
            </div>
          }

          <p
            class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty leading-relaxed"
          >
            {{ project.fullDescription }}
          </p>

          <footer
            class="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm"
          >
            <div class="flex flex-wrap items-center gap-gutter-md">
              @if (project.url) {
                <a
                  [href]="project.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 transition-opacity duration-state-change whitespace-nowrap"
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                    >open_in_new</mat-icon
                  >
                  <span>{{ state.t().visit }}</span>
                </a>
              }

              @if (project.repoUrl) {
                <a
                  [href]="project.repoUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 transition-opacity duration-state-change whitespace-nowrap"
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                    >code</mat-icon
                  >
                  <span>{{ state.t().sourceCode }}</span>
                </a>
              }
            </div>

            <button
              #closeBtn
              type="button"
              (click)="close()"
              class="ml-auto font-label text-label-md text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 transition-opacity duration-state-change cursor-pointer whitespace-nowrap shrink-0"
            >
              {{ state.t().close }}
            </button>
          </footer>
        </div>
      </div>
    }
  `,
})
export class ProjectModal {
  readonly state = inject(PortfolioState);
  readonly imageFailed = signal(false);

  private readonly closeBtnRef =
    viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  constructor() {
    effect(() => {
      const project = this.state.selectedProject();
      this.imageFailed.set(false);
      if (project) {
        queueMicrotask(() => {
          this.closeBtnRef()?.nativeElement.focus();
        });
      }
    });
  }

  close(): void {
    this.state.closeProject();
  }

  onEscape(): void {
    if (this.state.selectedProject()) {
      this.close();
    }
  }
}
