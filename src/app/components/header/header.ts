import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {MatIconModule} from '@angular/material/icon';
import {PROFILE_INFO} from '../../data/portfolio.data';
import {Locale, ThemeMode} from '../../models/portfolio.model';
import {PortfolioState} from '../../services/portfolio-state';

interface ThemeOption {
  mode: ThemeMode;
  icon: string;
}

@Component({
  selector: 'app-header',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeThemeMenu()',
  },
  template: `
    <header
      class="w-full flex flex-col sm:flex-row flex-wrap items-end sm:items-center justify-end gap-gutter-sm sm:gap-gutter-md"
    >
      <div class="flex flex-wrap items-center justify-end gap-gutter-sm sm:gap-gutter-md">
        <!-- Language Switcher -->
        <nav
          [attr.aria-label]="state.t().langSelectorLabel"
          class="inline-flex items-center border border-light-outline dark:border-dark-outline rounded-none"
        >
          <button
            type="button"
            [attr.aria-pressed]="state.locale() === 'fr'"
            (click)="selectLocale('fr')"
            class="px-gutter-sm py-gutter-xs font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change"
            [class]="
              state.locale() === 'fr'
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'bg-light-surface text-light-on-surface-variant dark:bg-dark-surface dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            "
          >
            FR
          </button>
          <button
            type="button"
            [attr.aria-pressed]="state.locale() === 'en'"
            (click)="selectLocale('en')"
            class="px-gutter-sm py-gutter-xs font-label text-label-sm border-l border-light-outline dark:border-dark-outline whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change"
            [class]="
              state.locale() === 'en'
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'bg-light-surface text-light-on-surface-variant dark:bg-dark-surface dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            "
          >
            EN
          </button>
        </nav>

        <!-- Theme Switcher Dropdown -->
        <div #themeDropdown class="relative inline-block">
          <button
            type="button"
            aria-haspopup="menu"
            [attr.aria-expanded]="themeMenuOpen()"
            [attr.aria-label]="state.t().themeSelectorLabel"
            (click)="toggleThemeMenu($event)"
            class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-state-change"
          >
            <mat-icon
              aria-hidden="true"
              class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
              >{{ activeThemeIcon() }}</mat-icon
            >
            <span>{{ activeThemeLabel() }}</span>
            <mat-icon
              aria-hidden="true"
              class="!text-[15px] !w-[15px] !h-[15px] !leading-none transition-transform duration-state-change"
              [class.rotate-180]="themeMenuOpen()"
              >expand_more</mat-icon
            >
          </button>

          @if (themeMenuOpen()) {
            <div
              role="menu"
              class="absolute right-0 mt-1 min-w-[144px] z-40 bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[4px_4px_0px_0px_#111111] dark:shadow-[4px_4px_0px_0px_#000000] py-1"
            >
              @for (option of themeOptions; track option.mode) {
                <button
                  type="button"
                  role="menuitem"
                  (click)="selectTheme(option.mode)"
                  class="w-full flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs text-left font-label text-label-sm cursor-pointer whitespace-nowrap transition-colors duration-state-change"
                  [class]="
                    state.themeMode() === option.mode
                      ? 'text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-low dark:bg-dark-surface-container-high font-medium'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface'
                  "
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                    >{{ option.icon }}</mat-icon
                  >
                  <span>{{ state.t().themeLabels[option.mode] }}</span>
                </button>
              }
            </div>
          }
        </div>
      </div>

      <!-- Prominent CV CTA (static PDF file) -->
      <div class="relative flex flex-col items-end">
        <button
          type="button"
          [disabled]="cvChecking()"
          (click)="onDownloadCv()"
          class="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none shadow-[3px_3px_0px_0px_#111111] dark:shadow-[3px_3px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-transform duration-state-change font-label text-label-md cursor-pointer disabled:opacity-70 whitespace-nowrap shrink-0"
        >
          <mat-icon
            aria-hidden="true"
            class="!text-[18px] !w-[18px] !h-[18px] !leading-none"
            >{{ cvDownloaded() ? 'check' : 'download' }}</mat-icon
          >
          <span>{{
            cvDownloaded() ? state.t().cvDownloaded : state.t().downloadCv
          }}</span>
        </button>

        @if (cvUnavailable()) {
          <p
            role="status"
            class="mt-1 font-label text-label-sm text-red-700 dark:text-red-400 text-right max-w-[320px]"
          >
            {{ state.t().cvUnavailable }}
          </p>
        }
      </div>
    </header>
  `,
})
export class Header {
  readonly state = inject(PortfolioState);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly themeDropdownRef =
    viewChild<ElementRef<HTMLElement>>('themeDropdown');

  readonly themeMenuOpen = signal(false);
  readonly cvDownloaded = signal(false);
  readonly cvChecking = signal(false);
  readonly cvUnavailable = signal(false);

  readonly themeOptions: readonly ThemeOption[] = [
    {mode: 'light', icon: 'light_mode'},
    {mode: 'dark', icon: 'dark_mode'},
    {mode: 'system', icon: 'desktop_windows'},
  ];

  readonly activeThemeIcon = computed(() => {
    const mode = this.state.themeMode();
    return (
      this.themeOptions.find((option) => option.mode === mode)?.icon ??
      'light_mode'
    );
  });

  readonly activeThemeLabel = computed(
    () => this.state.t().themeLabels[this.state.themeMode()],
  );

  private resetTimerId: number | null = null;

  selectLocale(locale: Locale): void {
    this.state.setLocale(locale);
  }

  toggleThemeMenu(event: Event): void {
    event.stopPropagation();
    this.themeMenuOpen.update((open) => !open);
  }

  closeThemeMenu(): void {
    this.themeMenuOpen.set(false);
  }

  selectTheme(mode: ThemeMode): void {
    this.state.setThemeMode(mode);
    this.themeMenuOpen.set(false);
  }

  onDocumentClick(event: Event): void {
    const container = this.themeDropdownRef()?.nativeElement;
    if (
      this.themeMenuOpen() &&
      container &&
      !container.contains(event.target as Node)
    ) {
      this.themeMenuOpen.set(false);
    }
  }

  async onDownloadCv(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || this.cvChecking()) {
      return;
    }

    const locale = this.state.locale();
    const fileUrl = PROFILE_INFO.cvFiles[locale];
    const downloadName =
      locale === 'fr'
        ? 'Benjamin-Ohandja-CV-FR.pdf'
        : 'Benjamin-Ohandja-CV-EN.pdf';

    this.cvUnavailable.set(false);
    this.cvChecking.set(true);

    try {
      const response = await fetch(fileUrl, {method: 'HEAD'});
      const contentType = (
        response.headers.get('content-type') ?? ''
      ).toLowerCase();
      const isPdfFile = response.ok && !contentType.includes('text/html');

      if (!isPdfFile) {
        this.cvUnavailable.set(true);
        return;
      }

      const anchor = this.document.createElement('a');
      anchor.href = fileUrl;
      anchor.download = downloadName;
      anchor.rel = 'noopener';
      this.document.body.appendChild(anchor);
      anchor.click();
      this.document.body.removeChild(anchor);

      this.cvDownloaded.set(true);
      if (this.resetTimerId !== null) {
        window.clearTimeout(this.resetTimerId);
      }
      this.resetTimerId = window.setTimeout(() => {
        this.cvDownloaded.set(false);
        this.resetTimerId = null;
      }, 2400);
    } catch {
      this.cvUnavailable.set(true);
    } finally {
      this.cvChecking.set(false);
    }
  }
}
