import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {PROFILE_INFO} from '../../data/portfolio.data';
import {PortfolioState} from '../../services/portfolio-state';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer
      class="pt-gutter-md md:pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-gutter-sm sm:gap-gutter-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
    >
      <div class="flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg">
        <a
          [href]="profile.linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          LinkedIn
        </a>
        <a
          [href]="profile.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          GitHub
        </a>
        <a
          [href]="profile.whatsappUrl"
          target="_blank"
          rel="noopener noreferrer"
          [attr.aria-label]="state.t().whatsappAriaLabel"
          class="font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          {{ state.t().whatsappLabel }}
        </a>
        <a
          [href]="'mailto:' + profile.email"
          class="font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          {{ profile.email }}
        </a>
      </div>
      <p class="font-label text-label-sm tabular-nums whitespace-nowrap shrink-0">
        {{ state.t().copyright }}
      </p>
    </footer>
  `,
})
export class Footer {
  readonly state = inject(PortfolioState);
  readonly profile = PROFILE_INFO;
}
