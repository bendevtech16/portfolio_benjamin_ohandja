import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  viewChild,
} from '@angular/core';
import {animate, stagger} from 'motion';
import {Footer} from '../../components/footer/footer';
import {Header} from '../../components/header/header';
import {Hero} from '../../components/hero/hero';
import {ProjectModal} from '../../components/project-modal/project-modal';
import {ProjectsGrid} from '../../components/projects-grid/projects-grid';

@Component({
  selector: 'app-home-page',
  imports: [Header, Hero, ProjectsGrid, Footer, ProjectModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #pageShell
      class="min-h-screen flex flex-col justify-between max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-gutter-xl gap-gutter-xl sm:gap-section"
    >
      <app-header class="reveal-section block" />

      <main class="flex flex-col gap-gutter-xl sm:gap-section">
        <app-hero class="reveal-section block" />
        <app-projects-grid class="reveal-section block" />
      </main>

      <app-footer class="reveal-section block" />
    </div>

    <app-project-modal />
  `,
})
export class HomePage {
  private readonly pageShell = viewChild<ElementRef<HTMLElement>>('pageShell');

  constructor() {
    afterNextRender(() => {
      const container = this.pageShell()?.nativeElement;
      if (!container) {
        return;
      }
      const prefersReducedMotion =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        return;
      }
      const sections = container.querySelectorAll('.reveal-section');
      if (sections.length === 0) {
        return;
      }
      try {
        animate(
          sections,
          {y: [8, 0]},
          {
            delay: stagger(0.05),
            duration: 0.3,
            ease: 'easeOut',
          },
        );
      } catch {
        // Never hide content if the Web Animations API is unavailable
      }
    });
  }
}
