import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {ProjectEditorModal} from '../../components/project-editor-modal/project-editor-modal';
import {TechIcon} from '../../components/tech-icon/tech-icon';
import {PROJECT_CATEGORIES} from '../../data/portfolio.data';
import {ProjectCategory} from '../../models/portfolio.model';
import {AdminAuth} from '../../services/admin-auth';
import {PortfolioState} from '../../services/portfolio-state';

interface BannerFeedback {
  tone: 'success' | 'error';
  message: string;
}

@Component({
  selector: 'app-admin-page',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, TechIcon, ProjectEditorModal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="min-h-screen max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-gutter-xl flex flex-col gap-gutter-lg"
    >
      <!-- Top bar -->
      <header
        class="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-light-outline dark:border-dark-outline pb-gutter-md"
      >
        <div class="flex flex-col gap-0.5">
          <p
            class="font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {{ state.t().nameUpper }}
          </p>
          <h1
            class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
          >
            {{ isFr() ? 'Dashboard Admin' : 'Admin Dashboard' }}
          </h1>
        </div>

        <div class="flex flex-wrap items-center gap-gutter-sm">
          <a
            routerLink="/"
            class="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap"
          >
            <mat-icon
              aria-hidden="true"
              class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
              >arrow_back</mat-icon
            >
            <span>{{ isFr() ? 'Voir le portfolio' : 'View portfolio' }}</span>
          </a>

          @if (auth.isUnlocked()) {
            <button
              type="button"
              (click)="lock()"
              class="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                >lock</mat-icon
              >
              <span>{{ isFr() ? 'Verrouiller' : 'Lock' }}</span>
            </button>
          }
        </div>
      </header>

      @if (!auth.isUnlocked()) {
        <!-- Passphrase Setup / Unlock Gate -->
        <main class="flex-1 flex items-center justify-center py-gutter-xl">
          <section
            class="w-full max-w-[440px] bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[4px_4px_0px_0px_#111111] dark:shadow-[4px_4px_0px_0px_#000000] p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div class="flex flex-col gap-gutter-xs">
              <div class="flex items-center gap-gutter-xs">
                <mat-icon
                  aria-hidden="true"
                  class="!text-[22px] !w-[22px] !h-[22px] text-light-on-surface dark:text-dark-on-surface"
                  >{{ auth.hasConfiguredPassphrase() ? 'lock' : 'key' }}</mat-icon
                >
                <h2
                  class="font-title text-title-md font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  @if (auth.hasConfiguredPassphrase()) {
                    {{ isFr() ? 'Accès privé' : 'Private access' }}
                  } @else {
                    {{
                      isFr()
                        ? 'Configurer le code admin local'
                        : 'Set up local admin passphrase'
                    }}
                  }
                </h2>
              </div>
              <p
                class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
              >
                @if (auth.hasConfiguredPassphrase()) {
                  {{
                    isFr()
                      ? 'Entrez votre phrase secrète pour gérer vos projets Web & Mobile.'
                      : 'Enter your passphrase to manage your Web & Mobile projects.'
                  }}
                } @else {
                  {{
                    isFr()
                      ? 'Première visite : choisissez une phrase secrète (6 caractères min.). Elle est stockée hachée (PBKDF2) uniquement dans votre navigateur.'
                      : 'First visit: choose a passphrase (min. 6 characters). It is stored hashed (PBKDF2) locally in this browser only.'
                  }}
                }
              </p>
            </div>

            @if (authError()) {
              <p
                role="alert"
                class="px-gutter-sm py-gutter-xs border border-red-700 text-red-800 bg-red-50 dark:border-red-400 dark:text-red-200 dark:bg-red-950/40 font-label text-label-sm"
              >
                {{ authError() }}
              </p>
            }

            <form
              [formGroup]="authForm"
              (ngSubmit)="onAuthSubmit()"
              class="flex flex-col gap-gutter-sm"
              novalidate
            >
              <div class="flex flex-col gap-1">
                <label
                  for="admin-passphrase"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ isFr() ? 'Phrase secrète' : 'Passphrase' }}
                </label>
                <div class="flex gap-1">
                  <input
                    id="admin-passphrase"
                    [type]="showPassphrase() ? 'text' : 'password'"
                    formControlName="passphrase"
                    autocomplete="current-password"
                    class="flex-1 px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                  />
                  <button
                    type="button"
                    (click)="togglePassphraseVisibility()"
                    [attr.aria-label]="
                      showPassphrase()
                        ? isFr()
                          ? 'Masquer'
                          : 'Hide'
                        : isFr()
                          ? 'Afficher'
                          : 'Show'
                    "
                    class="px-gutter-xs border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface rounded-none cursor-pointer"
                  >
                    <mat-icon
                      aria-hidden="true"
                      class="!text-[18px] !w-[18px] !h-[18px] !leading-none"
                      >{{ showPassphrase() ? 'visibility_off' : 'visibility' }}</mat-icon
                    >
                  </button>
                </div>
              </div>

              <button
                type="submit"
                [disabled]="authBusy()"
                class="mt-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none shadow-[3px_3px_0px_0px_#111111] dark:shadow-[3px_3px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform duration-state-change font-label text-label-md cursor-pointer disabled:opacity-60"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[18px] !w-[18px] !h-[18px] !leading-none"
                  >{{ auth.hasConfiguredPassphrase() ? 'login' : 'verified_user' }}</mat-icon
                >
                <span>
                  @if (auth.hasConfiguredPassphrase()) {
                    {{ isFr() ? 'Déverrouiller' : 'Unlock' }}
                  } @else {
                    {{ isFr() ? 'Enregistrer et ouvrir' : 'Save & open' }}
                  }
                </span>
              </button>
            </form>

            <p
              class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-sm"
            >
              {{
                isFr()
                  ? 'Mode sans base de données : après vos ajouts, exportez ou copiez le code TypeScript pour mettre à jour portfolio.data.ts sur Vercel/Netlify.'
                  : 'Database-free mode: after editing, export JSON or copy the TypeScript snippet to update portfolio.data.ts on Vercel/Netlify.'
              }}
            </p>
          </section>
        </main>
      } @else {
        <!-- Unlocked Admin Studio -->
        <main class="flex flex-col gap-gutter-lg">
          <!-- Static workflow notice & metrics -->
          <section class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <div
              class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
            >
              <span
                class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
              >
                {{ isFr() ? 'Total projets' : 'Total projects' }}
              </span>
              <span
                class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ state.projects().length }}
              </span>
            </div>

            <div
              class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
            >
              <span
                class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
              >
                Web
              </span>
              <span
                class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ webCount() }}
              </span>
            </div>

            <div
              class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
            >
              <span
                class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
              >
                Mobile
              </span>
              <span
                class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ mobileCount() }}
              </span>
            </div>

            <div
              class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
            >
              <span
                class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase"
              >
                {{ isFr() ? 'Brouillons locaux' : 'Local drafts' }}
              </span>
              <span
                class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                {{ customCount() }}
              </span>
            </div>
          </section>

          @if (feedback(); as banner) {
            <div
              role="status"
              class="px-gutter-sm py-gutter-xs border rounded-none font-label text-label-sm flex items-center gap-gutter-xs"
              [class]="
                banner.tone === 'success'
                  ? 'border-emerald-700 text-emerald-800 bg-emerald-50 dark:border-emerald-400 dark:text-emerald-200 dark:bg-emerald-950/40'
                  : 'border-red-700 text-red-800 bg-red-50 dark:border-red-400 dark:text-red-200 dark:bg-red-950/40'
              "
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                >{{ banner.tone === 'success' ? 'check_circle' : 'error' }}</mat-icon
              >
              <span>{{ banner.message }}</span>
            </div>
          }

          <!-- Actions toolbar -->
          <section
            class="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-sm border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm"
          >
            <div class="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                (click)="openNewProject()"
                class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none shadow-[3px_3px_0px_0px_#111111] dark:shadow-[3px_3px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] transition-transform duration-state-change font-label text-label-sm cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                  >add</mat-icon
                >
                <span>{{ state.t().addProject }}</span>
              </button>

              <button
                type="button"
                (click)="copyTypeScript()"
                class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                  >content_copy</mat-icon
                >
                <span>{{
                  isFr() ? 'Copier code TS' : 'Copy TS code'
                }}</span>
              </button>

              <button
                type="button"
                (click)="exportJson()"
                class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                  >download</mat-icon
                >
                <span>{{ state.t().editor.exportJson }}</span>
              </button>

              <label
                class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                  >upload_file</mat-icon
                >
                <span>{{ state.t().editor.importJson }}</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  class="sr-only"
                  (change)="onImportJson($event)"
                />
              </label>
            </div>

            <div class="flex flex-wrap items-center gap-gutter-sm">
              <label for="admin-category-filter" class="sr-only">{{
                state.t().filterByCategoryLabel
              }}</label>
              <select
                id="admin-category-filter"
                [value]="categoryFilter()"
                (change)="onCategoryChange($event)"
                class="px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm cursor-pointer"
              >
                <option value="all">{{ state.t().allCategories }}</option>
                @for (cat of categories; track cat) {
                  <option [value]="cat">
                    {{ state.t().categoryLabels[cat] }}
                  </option>
                }
              </select>

              @if (state.hasCustomProjects()) {
                @if (!confirmingReset()) {
                  <button
                    type="button"
                    (click)="confirmingReset.set(true)"
                    class="inline-flex items-center gap-1 font-label text-label-sm text-red-700 dark:text-red-400 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    <span>{{ state.t().editor.resetCustomData }}</span>
                  </button>
                } @else {
                  <span class="inline-flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      (click)="confirmReset()"
                      class="px-2 py-0.5 bg-red-700 text-white border border-light-outline rounded-none font-label text-label-sm cursor-pointer"
                    >
                      {{ state.t().confirmDelete }}
                    </button>
                    <button
                      type="button"
                      (click)="confirmingReset.set(false)"
                      class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant underline underline-offset-4 cursor-pointer"
                    >
                      {{ state.t().cancel }}
                    </button>
                  </span>
                }
              }
            </div>
          </section>

          <!-- Static deployment guidance -->
          <p
            class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant"
          >
            {{
              isFr()
                ? 'Publication Vercel / Netlify : créez vos projets Web & Mobile ici, cliquez sur « Copier code TS », collez-le dans src/app/data/portfolio.data.ts, puis faites un git push.'
                : 'Vercel / Netlify publishing: create your Web & Mobile projects here, click "Copy TS code", paste into src/app/data/portfolio.data.ts, and git push.'
            }}
          </p>

          <!-- Projects list -->
          <section class="flex flex-col gap-gutter-sm">
            @for (project of adminProjects(); track project.id) {
              <article
                class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md p-gutter-md bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none"
              >
                <div class="flex flex-col sm:flex-row sm:items-center gap-gutter-md min-w-0">
                  <div
                    class="w-28 aspect-video shrink-0 overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container-low flex items-center justify-center"
                  >
                    @if (project.image) {
                      <img
                        [src]="project.image"
                        [alt]="project.title"
                        referrerpolicy="no-referrer"
                        class="w-full h-full object-cover"
                      />
                    } @else {
                      <mat-icon
                        aria-hidden="true"
                        class="!text-[24px] !w-[24px] !h-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >terminal</mat-icon
                      >
                    }
                  </div>

                  <div class="flex flex-col gap-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-gutter-xs">
                      <h3
                        class="font-title text-title-md font-bold text-light-on-surface dark:text-dark-on-surface"
                      >
                        {{ project.title }}
                      </h3>
                      <span
                        class="font-label text-label-sm px-1.5 py-0.5 border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{ project.categoryLabel }}
                      </span>
                      @if (project.year) {
                        <span
                          class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          {{ project.year }}
                        </span>
                      }
                      <span
                        class="font-label text-label-sm underline underline-offset-2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {{
                          project.isCustom
                            ? isFr()
                              ? 'Brouillon local'
                              : 'Local draft'
                            : isFr()
                              ? 'Publié'
                              : 'Published'
                        }}
                      </span>
                    </div>

                    <p
                      class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                    >
                      {{ project.shortDescription }}
                    </p>

                    <div class="flex flex-wrap items-center gap-2 pt-0.5">
                      @for (tool of project.toolRefs; track tool.id) {
                        <span
                          class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                        >
                          <app-tech-icon
                            [toolId]="tool.id"
                            [label]="tool.label"
                            size="sm"
                            [showTooltip]="false"
                            [zoomOnHover]="false"
                          />
                          <span>{{ tool.label }}</span>
                        </span>
                      }
                    </div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    (click)="editProject(project.id)"
                    class="inline-flex items-center gap-1 px-gutter-sm py-1 border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <mat-icon
                      aria-hidden="true"
                      class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                      >edit</mat-icon
                    >
                    <span>{{ state.t().editProject }}</span>
                  </button>

                  @if (project.isCustom) {
                    @if (pendingDeleteId() !== project.id) {
                      <button
                        type="button"
                        (click)="pendingDeleteId.set(project.id)"
                        class="inline-flex items-center gap-1 px-gutter-sm py-1 border border-red-700 dark:border-red-400 text-red-700 dark:text-red-400 bg-transparent rounded-none font-label text-label-sm hover:opacity-75 cursor-pointer"
                      >
                        <mat-icon
                          aria-hidden="true"
                          class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                          >delete</mat-icon
                        >
                        <span>{{ state.t().deleteProject }}</span>
                      </button>
                    } @else {
                      <span class="inline-flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          (click)="deleteProject(project.id)"
                          class="px-2 py-1 bg-red-700 text-white border border-light-outline rounded-none font-label text-label-sm cursor-pointer"
                        >
                          {{ state.t().confirmDelete }}
                        </button>
                        <button
                          type="button"
                          (click)="pendingDeleteId.set(null)"
                          class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant underline underline-offset-4 cursor-pointer"
                        >
                          {{ state.t().cancel }}
                        </button>
                      </span>
                    }
                  }
                </div>
              </article>
            } @empty {
              <div
                class="border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface-container p-gutter-lg text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                {{ state.t().noProjectsMatch }}
              </div>
            }
          </section>
        </main>

        <app-project-editor-modal />
      }
    </div>
  `,
})
export class AdminPage {
  readonly state = inject(PortfolioState);
  readonly auth = inject(AdminAuth);

  readonly categories = PROJECT_CATEGORIES;
  readonly categoryFilter = signal<ProjectCategory | 'all'>('all');
  readonly pendingDeleteId = signal<string | null>(null);
  readonly confirmingReset = signal(false);
  readonly feedback = signal<BannerFeedback | null>(null);

  readonly showPassphrase = signal(false);
  readonly authBusy = signal(false);
  readonly authError = signal<string | null>(null);

  readonly isFr = computed(() => this.state.locale() === 'fr');

  readonly webCount = computed(
    () => this.state.projects().filter((p) => p.category === 'web').length,
  );
  readonly mobileCount = computed(
    () => this.state.projects().filter((p) => p.category === 'mobile').length,
  );
  readonly customCount = computed(
    () => this.state.projects().filter((p) => p.isCustom).length,
  );

  readonly adminProjects = computed(() => {
    const filter = this.categoryFilter();
    const list = this.state.projects();
    return filter === 'all' ? list : list.filter((p) => p.category === filter);
  });

  readonly authForm = new FormGroup({
    passphrase: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  togglePassphraseVisibility(): void {
    this.showPassphrase.update((visible) => !visible);
  }

  async onAuthSubmit(): Promise<void> {
    if (this.authBusy()) {
      return;
    }
    const raw = this.authForm.controls.passphrase.value.trim();
    if (!raw) {
      this.authError.set(
        this.isFr()
          ? 'Veuillez saisir une phrase secrète.'
          : 'Please enter a passphrase.',
      );
      return;
    }

    this.authError.set(null);
    this.authBusy.set(true);

    try {
      if (this.auth.hasConfiguredPassphrase()) {
        const ok = await this.auth.unlock(raw);
        if (!ok) {
          this.authError.set(
            this.isFr() ? 'Phrase secrète incorrecte.' : 'Invalid passphrase.',
          );
          return;
        }
      } else {
        if (raw.length < 6) {
          this.authError.set(
            this.isFr()
              ? 'Utilisez au moins 6 caractères.'
              : 'Use at least 6 characters.',
          );
          return;
        }
        const ok = await this.auth.setupPassphrase(raw);
        if (!ok) {
          this.authError.set(
            this.isFr()
              ? 'Impossible de configurer le code local.'
              : 'Unable to configure local passphrase.',
          );
          return;
        }
      }
      this.authForm.reset({passphrase: ''});
    } finally {
      this.authBusy.set(false);
    }
  }

  lock(): void {
    this.state.closeEditor();
    this.auth.lock();
    this.feedback.set(null);
    this.pendingDeleteId.set(null);
    this.confirmingReset.set(false);
  }

  openNewProject(): void {
    this.feedback.set(null);
    this.state.openNewProjectEditor();
  }

  editProject(projectId: string): void {
    this.feedback.set(null);
    this.state.openEditProjectEditor(projectId);
  }

  deleteProject(projectId: string): void {
    this.state.deleteCustomProject(projectId);
    this.pendingDeleteId.set(null);
    this.feedback.set({
      tone: 'success',
      message: this.isFr() ? 'Brouillon supprimé.' : 'Draft deleted.',
    });
  }

  confirmReset(): void {
    this.state.resetCustomProjects();
    this.confirmingReset.set(false);
    this.feedback.set({
      tone: 'success',
      message: this.isFr()
        ? 'Brouillons locaux réinitialisés.'
        : 'Local drafts reset.',
    });
  }

  onCategoryChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.categoryFilter.set(select.value as ProjectCategory | 'all');
  }

  exportJson(): void {
    const ok = this.state.exportProjectsJson();
    if (ok) {
      this.feedback.set({
        tone: 'success',
        message: this.state.t().editor.exportedSuccess,
      });
    }
  }

  async copyTypeScript(): Promise<void> {
    const snippet = this.state.getProjectsTypeScriptSnippet();
    try {
      await navigator.clipboard.writeText(snippet);
      this.feedback.set({
        tone: 'success',
        message: this.isFr()
          ? 'Code TypeScript copié — collez-le dans src/app/data/portfolio.data.ts.'
          : 'TypeScript snippet copied — paste into src/app/data/portfolio.data.ts.',
      });
    } catch {
      this.feedback.set({
        tone: 'error',
        message: this.isFr()
          ? 'Copie impossible : utilisez « Exporter JSON ».'
          : 'Unable to copy: use "Export JSON" instead.',
      });
    }
  }

  onImportJson(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const count = this.state.importProjectsJson(raw);
      if (count > 0) {
        this.feedback.set({
          tone: 'success',
          message: `${this.state.t().editor.importedSuccess} (${count})`,
        });
      } else {
        this.feedback.set({
          tone: 'error',
          message: this.state.t().editor.importError,
        });
      }
    };
    reader.readAsText(file);
    input.value = '';
  }
}
