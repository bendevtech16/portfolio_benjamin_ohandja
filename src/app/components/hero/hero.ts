import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {PROFILE_INFO} from '../../data/portfolio.data';
import {PortfolioState} from '../../services/portfolio-state';
import {TechIcon} from '../tech-icon/tech-icon';

@Component({
  selector: 'app-hero',
  imports: [MatIconModule, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-center"
    >
      <!-- Left: Large Square Photo with Offset Shadow -->
      <div class="md:col-span-5">
        <div
          class="aspect-square w-full max-w-sm border border-light-outline dark:border-dark-outline rounded-none shadow-[6px_6px_0px_0px_#111111] dark:shadow-[6px_6px_0px_0px_#000000] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container"
        >
          @if (!portraitFailed()) {
            <img
              [src]="profile.portraitUrl"
              [alt]="state.t().portraitAlt"
              referrerpolicy="no-referrer"
              (error)="portraitFailed.set(true)"
              class="w-full h-full object-cover object-top"
            />
          } @else {
            <div
              class="w-full h-full flex flex-col items-center justify-center gap-2 bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant p-gutter-lg text-center"
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[40px] !w-[40px] !h-[40px]"
                >person</mat-icon
              >
              <span class="font-title text-title-md">{{
                profile.fullName
              }}</span>
            </div>
          }
        </div>
      </div>

      <!-- Right: Bio, Location, Contact & Stack -->
      <div class="md:col-span-7 flex flex-col gap-gutter-md">
        <div class="flex flex-col gap-gutter-xs">
          <span
            class="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-widest"
          >
            {{ state.t().nameUpper }}
          </span>
          <h1
            class="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            {{ state.t().roleTitle }}
          </h1>
        </div>

        <p
          class="font-body text-body-md text-light-on-surface dark:text-dark-on-surface max-w-prose text-pretty"
        >
          {{ state.t().tagline }}
        </p>

        <!-- Location, Email & Phone -->
        <div
          class="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-gutter-xs sm:gap-gutter-lg text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          <span
            class="inline-flex items-center gap-gutter-xs font-label text-label-md"
          >
            <mat-icon
              aria-hidden="true"
              class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
              >location_on</mat-icon
            >
            <span>{{ state.t().location }}</span>
          </span>
          <a
            [href]="'mailto:' + profile.email"
            class="inline-flex items-center gap-gutter-xs font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change"
          >
            <mat-icon
              aria-hidden="true"
              class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
              >mail</mat-icon
            >
            <span>{{ profile.email }}</span>
          </a>
          <a
            [href]="profile.phoneHref"
            class="inline-flex items-center gap-gutter-xs font-label text-label-md hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4 transition-colors duration-state-change tabular-nums"
          >
            <mat-icon
              aria-hidden="true"
              class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
              >call</mat-icon
            >
            <span>{{ profile.phoneDisplay }}</span>
          </a>
        </div>

        <!-- Direct WhatsApp CTA -->
        <div>
          <a
            [href]="profile.whatsappUrl"
            target="_blank"
            rel="noopener noreferrer"
            [attr.aria-label]="state.t().whatsappAriaLabel"
            class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-xs bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none shadow-[3px_3px_0px_0px_#111111] dark:shadow-[3px_3px_0px_0px_#000000] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-all duration-state-change font-label text-label-md whitespace-nowrap shrink-0"
          >
            <svg
              class="w-4 h-4 shrink-0"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                fill="#1DA851"
                d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.14.11-1.84-.12-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.23-5.01-4.43-.15-.2-1.2-1.59-1.2-3.04s.76-2.16 1.03-2.45c.27-.29.59-.37.79-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.26 1.64 2.04 1.13 1 2.07 1.32 2.37 1.46.29.15.46.12.64-.07.17-.2.74-.86.93-1.16.2-.29.39-.24.66-.15.27.1 1.72.81 2.02.96.29.15.49.22.56.34.07.13.07.72-.17 1.4z"
              />
            </svg>
            <span>{{ state.t().whatsappLabel }}</span>
          </a>
        </div>

        <!-- Programming Languages (driven by TOOL_REGISTRY) -->
        <div class="flex flex-col gap-gutter-sm md:pt-gutter-xs">
          <h2
            class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider"
          >
            {{ state.t().languagesHeading }}
          </h2>
          <div class="flex flex-wrap items-center gap-gutter-md">
            @for (skill of state.heroLanguages; track skill.id) {
              <app-tech-icon [toolId]="skill.id" [label]="skill.label" />
            }
          </div>
        </div>

        <!-- Technologies (driven by TOOL_REGISTRY) -->
        <div class="flex flex-col gap-gutter-sm">
          <h2
            class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider"
          >
            {{ state.t().technologiesHeading }}
          </h2>
          <div class="flex flex-wrap items-center gap-gutter-md">
            @for (skill of state.heroTechnologies; track skill.id) {
              <app-tech-icon [toolId]="skill.id" [label]="skill.label" />
            }
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  readonly state = inject(PortfolioState);
  readonly profile = PROFILE_INFO;
  readonly portraitFailed = signal(false);
}
