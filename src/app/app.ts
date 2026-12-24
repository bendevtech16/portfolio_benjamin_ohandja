import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import {animate, stagger} from 'motion';
import {Footer} from './components/footer/footer';
import {Header} from './components/header/header';
import {Hero} from './components/hero/hero';
import {ProjectModal} from './components/project-modal/project-modal';
import {ProjectsGrid} from './components/projects-grid/projects-grid';
import {PortfolioState} from './services/portfolio-state';

@Component({
  selector: 'app-root',
  imports: [Header, Hero, ProjectsGrid, Footer, ProjectModal],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly state = inject(PortfolioState);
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
      animate(
        sections,
        {opacity: [0.01, 1], y: [10, 0]},
        {
          delay: stagger(0.06),
          duration: 0.35,
          ease: 'easeOut',
        },
      );
    });
  }
}
