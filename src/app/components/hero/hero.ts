import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {
  PROFILE_INFO,
  PROGRAMMING_LANGUAGES,
  TECHNOLOGIES,
} from '../../data/portfolio.data';
import {PortfolioState} from '../../services/portfolio-state';

@Component({
  selector: 'app-hero',
  imports: [MatIconModule],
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
              <span class="font-title text-title-md">{{ profile.fullName }}</span>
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
          <span class="inline-flex items-center gap-gutter-xs font-label text-label-md">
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

        <!-- Programming Languages -->
        <div class="flex flex-col gap-gutter-sm md:pt-gutter-xs">
          <h2
            class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider"
          >
            {{ state.t().languagesHeading }}
          </h2>
          <div class="flex flex-wrap items-center gap-gutter-md">
            @for (skill of languages; track skill.id) {
              <span
                role="img"
                tabindex="0"
                [attr.aria-label]="skill.label"
                class="group relative inline-flex items-center justify-center cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
              >
                <span
                  aria-hidden="true"
                  class="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150 ease-out absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 px-2 py-0.5 bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm whitespace-nowrap shadow-[2px_2px_0px_0px_#111111] dark:shadow-[2px_2px_0px_0px_#000000]"
                >
                  {{ skill.label }}
                </span>
                <span
                  class="inline-flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-125 group-focus-visible:scale-125"
                >
                @switch (skill.id) {
                  @case ('java') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 128 128" aria-hidden="true">
                      <path
                        fill="#007396"
                        d="M47.6 98.2s-4.7 2.7 3.4 3.7c9.7 1.1 14.7.9 25.4-1.1 0 0 2.8 1.8 6.8 3.3-24 10.3-54.3-.6-35.6-5.9zm-2.9-13.5s-5.3 3.9 2.8 4.8c10.4 1.1 18.6 1.2 32.8-1.6 0 0 2 2 5.1 3.1-29 8.5-61.3.7-40.7-6.3z"
                      />
                      <path
                        fill="#EA2D2E"
                        d="M69.9 61.3c6 6.9-1.6 13.1-1.6 13.1s15.1-7.8 8.2-17.6c-6.5-9.1-11.5-13.6 15.5-29.2 0-.1-42.4 10.6-22.1 33.7z"
                      />
                      <path
                        fill="#007396"
                        d="M102.1 108.2s3.5 2.9-3.9 5.1c-14 4.2-58.2 5.5-70.5.2-4.4-1.9 3.9-4.6 6.5-5.1 2.7-.6 4.2-.5 4.2-.5-4.9-3.4-31.5 6.7-13.5 9.6 49 7.9 89.3-3.6 77.2-9.3zM49.9 70.6s-22.5 5.4-8 7.3c6.1.8 18.4.6 29.8-.3 9.3-.8 18.7-2.4 18.7-2.4s-3.3 1.4-5.7 3c-22.9 6-67.2 3.2-54.5-3 10.8-5.2 19.7-4.6 19.7-4.6zm40.4 22.4c23.3-12.1 12.5-23.7 5-22.2-1.8.4-2.7.7-2.7.7s.7-1.1 2-1.5c14.9-5.2 26.4 15.5-4.8 23.7 0 0 .4-.3.5-.7z"
                      />
                      <path
                        fill="#EA2D2E"
                        d="M76.5 1.8s12.9 12.9-12.2 32.7C44.1 50.4 59.7 59.5 64.3 69.9 52.6 59.3 44 50 49.7 41.3 58.1 28.6 81.4 22.4 76.5 1.8z"
                      />
                      <path
                        fill="#007396"
                        d="M52.2 126.1c22.4 1.4 56.8-.8 57.6-11.4 0 0-1.6 4-18.5 7.2-19.1 3.6-42.7 3.2-56.7.9 0 0 2.9 2.4 17.6 3.3z"
                      />
                    </svg>
                  }
                  @case ('typescript') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <rect width="20" height="20" x="2" y="2" fill="#3178C6" />
                      <path
                        fill="#FFFFFF"
                        d="M11.6 13.4H9.4v6.2H7.6v-6.2H5.4v-1.6h6.2v1.6zm6.9 4.5c0 1.2-.9 2-2.5 2-.9 0-1.8-.3-2.4-.7v-1.6c.6.4 1.4.8 2.2.8.7 0 1.1-.3 1.1-.7 0-.5-.4-.7-1.4-1.1-1.3-.5-2-1.1-2-2.2 0-1.2.9-2 2.4-2 .8 0 1.6.2 2.1.5v1.6c-.5-.3-1.2-.6-1.9-.6-.6 0-1 .2-1 .6 0 .4.4.6 1.3 1 1.4.5 2.1 1.1 2.1 2.4z"
                      />
                    </svg>
                  }
                  @case ('kotlin') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <defs>
                        <linearGradient id="kotlin-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stop-color="#E44857" />
                          <stop offset="47%" stop-color="#C711E1" />
                          <stop offset="100%" stop-color="#7F52FF" />
                        </linearGradient>
                      </defs>
                      <polygon
                        fill="url(#kotlin-grad)"
                        points="2,2 22,2 12,12 22,22 2,22"
                      />
                    </svg>
                  }
                  @case ('csharp') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#68217A"
                        d="M12 1.8l9 5.2v10L12 22.2 3 17V7l9-5.2z"
                      />
                      <path
                        fill="#FFFFFF"
                        d="M13.2 14.3a3.6 3.6 0 1 1 0-4.6l-1.4 1.2a1.8 1.8 0 1 0 0 2.2l1.4 1.2z"
                      />
                      <path
                        fill="#FFFFFF"
                        d="M16.2 9.4h.9v5.2h-.9V9.4zm2 0h.9v5.2h-.9V9.4zm-3.1 1.4h4.7v.8h-4.7v-.8zm-.2 1.8h4.7v.8h-4.7v-.8z"
                      />
                    </svg>
                  }
                  @case ('python') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#3776AB"
                        d="M11.9 2c-3.3 0-3.1 1.4-3.1 1.4v2.6h5.3v.9H6.7S3.2 6.5 3.2 11.4s3 4.8 3 4.8h1.8v-2.4s-.1-3 3-3h5.2s2.9.1 2.9-2.8V5.1S19.6 2 11.9 2zm-2.3 1.7a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"
                      />
                      <path
                        fill="#FFD43B"
                        d="M12.1 22c3.3 0 3.1-1.4 3.1-1.4v-2.6H9.9v-.9h7.4s3.5.4 3.5-4.5-3-4.8-3-4.8H16v2.4s.1 3-3 3H7.8s-2.9-.1-2.9 2.8v2.9S4.4 22 12.1 22zm2.3-1.7a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z"
                      />
                    </svg>
                  }
                }
                </span>
              </span>
            }
          </div>
        </div>

        <!-- Technologies -->
        <div class="flex flex-col gap-gutter-sm">
          <h2
            class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider"
          >
            {{ state.t().technologiesHeading }}
          </h2>
          <div class="flex flex-wrap items-center gap-gutter-md">
            @for (skill of technologies; track skill.id) {
              <span
                role="img"
                tabindex="0"
                [attr.aria-label]="skill.label"
                class="group relative inline-flex items-center justify-center cursor-default focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
              >
                <span
                  aria-hidden="true"
                  class="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150 ease-out absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 px-2 py-0.5 bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm whitespace-nowrap shadow-[2px_2px_0px_0px_#111111] dark:shadow-[2px_2px_0px_0px_#000000]"
                >
                  {{ skill.label }}
                </span>
                <span
                  class="inline-flex items-center justify-center transition-transform duration-200 ease-out group-hover:scale-125 group-focus-visible:scale-125"
                >
                @switch (skill.id) {
                  @case ('spring-boot') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#6DB33F"
                        d="M21.4 7.5L13.5 3a3 3 0 0 0-3 0L2.6 7.5A3 3 0 0 0 1.1 10v4a3 3 0 0 0 1.5 2.6l7.9 4.5a3 3 0 0 0 3 0l7.9-4.5A3 3 0 0 0 22.9 14v-4a3 3 0 0 0-1.5-2.5z"
                      />
                      <path
                        fill="#FFFFFF"
                        d="M12 6.5a1 1 0 0 1 1 1v4a1 1 0 0 1-2 0v-4a1 1 0 0 1 1-1zm3.4 2.1a5 5 0 1 1-6.8 0 1 1 0 1 1 1.4 1.4 3 3 0 1 0 4 0 1 1 0 1 1 1.4-1.4z"
                      />
                    </svg>
                  }
                  @case ('angular') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#DD0031"
                        d="M12 2L3 5.2l1.4 11.7L12 22l7.6-5.1L21 5.2 12 2z"
                      />
                      <path fill="#C3002F" d="M12 2v20l7.6-5.1L21 5.2 12 2z" />
                      <path
                        fill="#FFFFFF"
                        d="M12 5.3L7.2 16h1.8l1-2.4h4l1 2.4h1.8L12 5.3zm0 3.7l1.3 3.1h-2.6L12 9z"
                      />
                    </svg>
                  }
                  @case ('vue') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#41B883"
                        d="M2 4h4l6 10.4L18 4h4L12 21.3 2 4z"
                      />
                      <path
                        fill="#35495E"
                        d="M6 4h3.6L12 8.2 14.4 4H18l-6 10.4L6 4z"
                      />
                    </svg>
                  }
                  @case ('nuxt') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#00DC82"
                        d="M13.5 19H3.1c-.4 0-.7-.2-.9-.5-.2-.3-.2-.7 0-1l5.9-10.2c.2-.3.5-.5.9-.5s.7.2.9.5l1.6 2.8L9.6 13.4 9 12.3 5.2 18.8h7.4l.9.2z"
                      />
                      <path
                        fill="#00DC82"
                        d="M15.1 6.8c-.2-.3-.5-.5-.9-.5s-.7.2-.9.5l-1.9 3.3L6.6 19h14.3c.4 0 .7-.2.9-.5.2-.3.2-.7 0-1l-6.7-10.7zm-3.8 10.5l2.9-5.1 3.1 5.1h-6z"
                      />
                    </svg>
                  }
                  @case ('nextjs') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="#111111"
                        class="stroke-transparent dark:stroke-[#3A3D42]"
                        stroke-width="1"
                      />
                      <path
                        fill="#FFFFFF"
                        d="M8.5 16.5V7.5h1.6l5.9 7.8V7.5h1.4v9h-1.5l-6-7.9v7.9H8.5z"
                      />
                    </svg>
                  }
                  @case ('android') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#3DDC84"
                        d="M17.6 11.5l1.9-3.3c.2-.3.1-.7-.2-.9-.3-.2-.7-.1-.9.2l-1.9 3.3a11.7 11.7 0 0 0-9 0L5.6 7.5c-.2-.3-.6-.4-.9-.2-.3.2-.4.6-.2.9l1.9 3.3A10.1 10.1 0 0 0 2 19h20a10.1 10.1 0 0 0-4.4-7.5zM7.6 16a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm8.8 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
                      />
                    </svg>
                  }
                  @case ('tailwind') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#06B6D4"
                        d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z"
                      />
                    </svg>
                  }
                  @case ('kubernetes') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <polygon
                        fill="#326CE5"
                        points="12,1.6 20.1,5.5 22.1,14.3 16.5,21.4 7.5,21.4 1.9,14.3 3.9,5.5"
                      />
                      <circle
                        cx="12"
                        cy="12.2"
                        r="4.2"
                        fill="none"
                        stroke="#FFFFFF"
                        stroke-width="1.5"
                      />
                      <circle cx="12" cy="12.2" r="1.5" fill="#FFFFFF" />
                      <path
                        stroke="#FFFFFF"
                        stroke-width="1.35"
                        stroke-linecap="round"
                        d="M12 5.2v2.9m5.5.4-2.2 1.8m3.4 4.1-2.8-.7m-1.1 5.2-1.2-2.6m-4.2 2.6 1.2-2.6m-5.3-1.9 2.8-.7m-1.6-5.2 2.2 1.8"
                      />
                    </svg>
                  }
                  @case ('docker') {
                    <svg class="w-7 h-7 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#2496ED"
                        d="M13 6h2.5v2.5H13V6zm-3 0h2.5v2.5H10V6zm-3 3h2.5v2.5H7V9zm3 0h2.5v2.5H10V9zm3 0h2.5v2.5H13V9zm-6-3h2.5v2.5H7V6zm-3 6h15.5c.8 0 1.4-.4 1.8-1-.3-.6-.9-1-1.6-1h-.7v-.5c0-.8.4-1.5 1-2-.7-.4-1.5-.3-2.1.2-.5.4-.8 1-.8 1.7v.6H4c-.5 0-1 .4-1 1 0 3.6 2.8 6.5 6.8 6.5 4.4 0 8.2-2.7 9.4-6.5H4z"
                      />
                    </svg>
                  }
                }
                </span>
              </span>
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
  readonly languages = PROGRAMMING_LANGUAGES;
  readonly technologies = TECHNOLOGIES;
  readonly portraitFailed = signal(false);
}
