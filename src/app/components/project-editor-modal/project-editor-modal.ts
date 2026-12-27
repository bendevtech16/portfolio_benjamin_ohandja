import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {PROJECT_CATEGORIES} from '../../data/portfolio.data';
import {ProjectCategory, ToolId} from '../../models/portfolio.model';
import {PortfolioState} from '../../services/portfolio-state';
import {ProjectRepository} from '../../services/project-repository';
import {TechIcon} from '../tech-icon/tech-icon';

type StatusTone = 'success' | 'error';

interface EditorStatus {
  tone: StatusTone;
  message: string;
}

@Component({
  selector: 'app-project-editor-modal',
  imports: [ReactiveFormsModule, MatIconModule, TechIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  styles: `
    @keyframes editor-panel-enter {
      from {
        opacity: 0;
        transform: translateY(8px) scale(0.985);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .editor-panel-anim {
      animation: editor-panel-enter 200ms cubic-bezier(0.2, 0, 0, 1);
    }
  `,
  template: `
    @if (state.editorOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-modal-title"
      >
        <button
          type="button"
          [attr.aria-label]="state.t().cancel"
          (click)="close()"
          class="fixed inset-0 w-full h-full bg-black/45 dark:bg-black/65 cursor-default border-0 p-0"
        ></button>

        <div
          class="editor-panel-anim relative z-10 w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-light-surface dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-none shadow-[0_16px_40px_rgba(0,0,0,0.2)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.68)] p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <header
            class="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm"
          >
            <h2
              id="editor-modal-title"
              class="font-headline text-headline-md font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              {{
                state.editingProject()
                  ? state.t().editor.editTitle
                  : state.t().editor.createTitle
              }}
            </h2>

            <button
              type="button"
              (click)="close()"
              [attr.aria-label]="state.t().close"
              class="inline-flex items-center justify-center p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[20px] !w-[20px] !h-[20px] !leading-none"
                >close</mat-icon
              >
            </button>
          </header>

          @if (status(); as feedback) {
            <div
              role="status"
              class="px-gutter-sm py-gutter-xs border rounded-none font-label text-label-sm flex items-center gap-gutter-xs"
              [class]="
                feedback.tone === 'success'
                  ? 'border-emerald-700 text-emerald-800 bg-emerald-50 dark:border-emerald-400 dark:text-emerald-200 dark:bg-emerald-950/40'
                  : 'border-red-700 text-red-800 bg-red-50 dark:border-red-400 dark:text-red-200 dark:bg-red-950/40'
              "
            >
              <mat-icon
                aria-hidden="true"
                class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                >{{ feedback.tone === 'success' ? 'check_circle' : 'error' }}</mat-icon
              >
              <span>{{ feedback.message }}</span>
            </div>
          }

          <form
            [formGroup]="form"
            (ngSubmit)="onSubmit()"
            class="flex flex-col gap-gutter-md"
            novalidate
          >
            <!-- Core info -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-gutter-sm">
              <div class="sm:col-span-6 flex flex-col gap-1">
                <label
                  for="proj-title"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.titleLabel }} *
                </label>
                <input
                  #titleInput
                  id="proj-title"
                  type="text"
                  formControlName="title"
                  [placeholder]="state.t().editor.titlePlaceholder"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
                @if (
                  form.controls.title.touched && form.controls.title.invalid
                ) {
                  <span class="font-label text-label-sm text-red-700 dark:text-red-400">
                    {{ state.t().editor.validationRequired }}
                  </span>
                }
              </div>

              <div class="sm:col-span-4 flex flex-col gap-1">
                <label
                  for="proj-category"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.categoryLabel }}
                </label>
                <select
                  id="proj-category"
                  formControlName="category"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                >
                  @for (cat of categories; track cat) {
                    <option [value]="cat">
                      {{ state.t().categoryLabels[cat] }}
                    </option>
                  }
                </select>
              </div>

              <div class="sm:col-span-2 flex flex-col gap-1">
                <label
                  for="proj-year"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.yearLabel }}
                </label>
                <input
                  id="proj-year"
                  type="number"
                  min="2000"
                  max="2100"
                  formControlName="year"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
              </div>
            </div>

            <!-- Descriptions -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div class="flex flex-col gap-1">
                <label
                  for="proj-short-fr"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.shortDescFrLabel }} *
                </label>
                <input
                  id="proj-short-fr"
                  type="text"
                  formControlName="shortDescriptionFr"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
                @if (
                  form.controls.shortDescriptionFr.touched &&
                  form.controls.shortDescriptionFr.invalid
                ) {
                  <span class="font-label text-label-sm text-red-700 dark:text-red-400">
                    {{ state.t().editor.validationRequired }}
                  </span>
                }
              </div>

              <div class="flex flex-col gap-1">
                <label
                  for="proj-short-en"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.shortDescEnLabel }}
                </label>
                <input
                  id="proj-short-en"
                  type="text"
                  formControlName="shortDescriptionEn"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div class="flex flex-col gap-1">
                <label
                  for="proj-full-fr"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.fullDescFrLabel }}
                </label>
                <textarea
                  id="proj-full-fr"
                  rows="3"
                  formControlName="fullDescriptionFr"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline resize-y"
                ></textarea>
              </div>

              <div class="flex flex-col gap-1">
                <label
                  for="proj-full-en"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.fullDescEnLabel }}
                </label>
                <textarea
                  id="proj-full-en"
                  rows="3"
                  formControlName="fullDescriptionEn"
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline resize-y"
                ></textarea>
              </div>
            </div>

            <p
              class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant -mt-2"
            >
              {{ state.t().editor.optionalEnHint }}
            </p>

            <!-- Registry Tools Picker -->
            <div class="flex flex-col gap-gutter-xs">
              <span
                class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {{ state.t().editor.toolsLabel }}
              </span>
              <div class="flex flex-wrap gap-1.5">
                @for (tool of state.toolRegistry; track tool.id) {
                  <button
                    type="button"
                    [attr.aria-pressed]="isToolSelected(tool.id)"
                    (click)="toggleTool(tool.id)"
                    class="inline-flex items-center gap-1.5 px-2 py-1 border rounded-none font-label text-label-sm cursor-pointer transition-colors duration-state-change whitespace-nowrap"
                    [class]="
                      isToolSelected(tool.id)
                        ? 'bg-light-primary text-light-on-primary border-light-outline dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-outline'
                        : 'bg-light-surface text-light-on-surface border-light-outline-variant dark:bg-dark-surface dark:text-dark-on-surface dark:border-dark-outline-variant hover:border-light-outline dark:hover:border-dark-outline'
                    "
                  >
                    <app-tech-icon
                      [toolId]="tool.id"
                      [label]="tool.label"
                      size="sm"
                      [showTooltip]="false"
                      [zoomOnHover]="false"
                    />
                    <span>{{ tool.label }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Extra custom tools -->
            <div class="flex flex-col gap-gutter-xs">
              <label
                for="proj-extra-tool"
                class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
              >
                {{ state.t().editor.extraToolLabel }}
              </label>
              <div class="flex gap-gutter-xs">
                <input
                  id="proj-extra-tool"
                  type="text"
                  [formControl]="extraToolControl"
                  (keydown.enter)="addExtraTool($event)"
                  [placeholder]="state.t().editor.extraToolPlaceholder"
                  class="flex-1 px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
                <button
                  type="button"
                  (click)="addExtraTool()"
                  class="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap shrink-0"
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                    >add</mat-icon
                  >
                  <span>{{ state.t().editor.addTool }}</span>
                </button>
              </div>

              @if (extraTools().length > 0) {
                <div class="flex flex-wrap gap-1.5 pt-1">
                  @for (extra of extraTools(); track extra) {
                    <span
                      class="inline-flex items-center gap-1 px-2 py-0.5 border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-high rounded-none font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                    >
                      <span>{{ extra }}</span>
                      <button
                        type="button"
                        (click)="removeExtraTool(extra)"
                        [attr.aria-label]="
                          state.t().editor.removeToolLabel + ': ' + extra
                        "
                        class="inline-flex items-center justify-center hover:opacity-70 cursor-pointer"
                      >
                        <mat-icon
                          aria-hidden="true"
                          class="!text-[14px] !w-[14px] !h-[14px] !leading-none"
                          >close</mat-icon
                        >
                      </button>
                    </span>
                  }
                </div>
              }
            </div>

            <!-- Media & Links -->
            <div class="flex flex-col gap-gutter-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label
                  for="proj-image"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.imageUrlLabel }}
                </label>

                <label
                  class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 cursor-pointer"
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                    >upload</mat-icon
                  >
                  <span>{{ state.t().editor.imageUploadLabel }}</span>
                  <input
                    type="file"
                    accept="image/*"
                    class="sr-only"
                    (change)="onImageFileSelected($event)"
                  />
                </label>
              </div>

              <input
                id="proj-image"
                type="text"
                formControlName="image"
                placeholder="/assets/images/..."
                class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
              />
              @if (form.controls.image.touched && form.controls.image.invalid) {
                <span class="font-label text-label-sm text-red-700 dark:text-red-400">
                  {{ state.t().editor.validationUrl }}
                </span>
              }

              @if (form.controls.image.value && form.controls.image.valid) {
                <div
                  class="aspect-video w-40 overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant mt-1 bg-light-surface-container dark:bg-dark-surface-container-low"
                >
                  <img
                    [src]="form.controls.image.value"
                    [alt]="form.controls.title.value || 'Preview'"
                    referrerpolicy="no-referrer"
                    class="w-full h-full object-cover"
                  />
                </div>
              }
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <div class="flex flex-col gap-1">
                <label
                  for="proj-url"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.urlLabel }}
                </label>
                <input
                  id="proj-url"
                  type="url"
                  formControlName="url"
                  placeholder="https://..."
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
                @if (form.controls.url.touched && form.controls.url.invalid) {
                  <span class="font-label text-label-sm text-red-700 dark:text-red-400">
                    {{ state.t().editor.validationUrl }}
                  </span>
                }
              </div>

              <div class="flex flex-col gap-1">
                <label
                  for="proj-repo"
                  class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  {{ state.t().editor.repoUrlLabel }}
                </label>
                <input
                  id="proj-repo"
                  type="url"
                  formControlName="repoUrl"
                  placeholder="https://github.com/..."
                  class="w-full px-gutter-sm py-gutter-xs bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline rounded-none font-body text-body-md focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-light-outline dark:focus-visible:outline-dark-outline"
                />
                @if (
                  form.controls.repoUrl.touched && form.controls.repoUrl.invalid
                ) {
                  <span class="font-label text-label-sm text-red-700 dark:text-red-400">
                    {{ state.t().editor.validationUrl }}
                  </span>
                }
              </div>
            </div>

            <!-- Submit & Cancel -->
            <div
              class="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-end gap-gutter-sm"
            >
              <button
                type="button"
                (click)="close()"
                class="px-gutter-md py-gutter-xs border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface rounded-none font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer whitespace-nowrap"
              >
                {{ state.t().cancel }}
              </button>

              <button
                type="submit"
                class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary border border-light-outline dark:border-dark-outline rounded-none shadow-[3px_3px_0px_0px_#111111] dark:shadow-[3px_3px_0px_0px_#000000] hover:translate-x-[1px] hover:translate-y-[1px] active:translate-x-[2px] active:translate-y-[2px] transition-transform duration-state-change font-label text-label-md cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[16px] !w-[16px] !h-[16px] !leading-none"
                  >save</mat-icon
                >
                <span>{{ state.t().editor.save }}</span>
              </button>
            </div>
          </form>

          <!-- JSON Portability & Reset Strip -->
          <div
            class="pt-gutter-sm border-t border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm"
          >
            <div class="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                (click)="onExportJson()"
                class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                  >download</mat-icon
                >
                <span>{{ state.t().editor.exportJson }}</span>
              </button>

              <label
                class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline underline-offset-4 hover:opacity-75 cursor-pointer whitespace-nowrap"
              >
                <mat-icon
                  aria-hidden="true"
                  class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                  >upload_file</mat-icon
                >
                <span>{{ state.t().editor.importJson }}</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  class="sr-only"
                  (change)="onImportJsonSelected($event)"
                />
              </label>
            </div>

            @if (state.hasCustomProjects()) {
              @if (!confirmingReset()) {
                <button
                  type="button"
                  (click)="confirmingReset.set(true)"
                  class="inline-flex items-center gap-1 font-label text-label-sm text-red-700 dark:text-red-400 underline underline-offset-4 hover:opacity-75 cursor-pointer whitespace-nowrap"
                >
                  <mat-icon
                    aria-hidden="true"
                    class="!text-[15px] !w-[15px] !h-[15px] !leading-none"
                    >restart_alt</mat-icon
                  >
                  <span>{{ state.t().editor.resetCustomData }}</span>
                </button>
              } @else {
                <span class="inline-flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    (click)="onConfirmReset()"
                    class="px-2 py-0.5 bg-red-700 dark:bg-red-600 text-white border border-light-outline dark:border-dark-outline rounded-none font-label text-label-sm cursor-pointer whitespace-nowrap"
                  >
                    {{ state.t().confirmDelete }}
                  </button>
                  <button
                    type="button"
                    (click)="confirmingReset.set(false)"
                    class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant underline underline-offset-4 cursor-pointer whitespace-nowrap"
                  >
                    {{ state.t().cancel }}
                  </button>
                </span>
              }
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class ProjectEditorModal {
  readonly state = inject(PortfolioState);
  private readonly repository = inject(ProjectRepository);

  readonly categories = PROJECT_CATEGORIES;
  readonly selectedTools = signal<ToolId[]>([]);
  readonly extraTools = signal<string[]>([]);
  readonly status = signal<EditorStatus | null>(null);
  readonly confirmingReset = signal(false);

  private readonly titleInputRef =
    viewChild<ElementRef<HTMLInputElement>>('titleInput');

  private readonly optionalUrlValidator: ValidatorFn = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const raw = typeof control.value === 'string' ? control.value : '';
    return this.repository.isValidOptionalUrl(raw) ? null : {invalidUrl: true};
  };

  readonly extraToolControl = new FormControl('', {nonNullable: true});

  readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    category: new FormControl<ProjectCategory>('web', {nonNullable: true}),
    year: new FormControl<string>('', {nonNullable: true}),
    shortDescriptionFr: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    shortDescriptionEn: new FormControl('', {nonNullable: true}),
    fullDescriptionFr: new FormControl('', {nonNullable: true}),
    fullDescriptionEn: new FormControl('', {nonNullable: true}),
    image: new FormControl('', {
      nonNullable: true,
      validators: [this.optionalUrlValidator],
    }),
    url: new FormControl('', {
      nonNullable: true,
      validators: [this.optionalUrlValidator],
    }),
    repoUrl: new FormControl('', {
      nonNullable: true,
      validators: [this.optionalUrlValidator],
    }),
  });

  constructor() {
    effect(() => {
      const open = this.state.editorOpen();
      const project = this.state.editingProject();
      if (!open) {
        return;
      }
      this.status.set(null);
      this.confirmingReset.set(false);
      this.extraToolControl.setValue('');

      if (project) {
        this.form.reset({
          title: project.title,
          category: project.category,
          year: project.year ? String(project.year) : '',
          shortDescriptionFr: project.shortDescription.fr,
          shortDescriptionEn: project.shortDescription.en,
          fullDescriptionFr: project.fullDescription.fr,
          fullDescriptionEn: project.fullDescription.en,
          image: project.image,
          url: project.url ?? '',
          repoUrl: project.repoUrl ?? '',
        });
        this.selectedTools.set([...project.tools]);
        this.extraTools.set([...(project.extraTools ?? [])]);
      } else {
        this.form.reset({
          title: '',
          category: 'web',
          year: '',
          shortDescriptionFr: '',
          shortDescriptionEn: '',
          fullDescriptionFr: '',
          fullDescriptionEn: '',
          image: '',
          url: '',
          repoUrl: '',
        });
        this.selectedTools.set([]);
        this.extraTools.set([]);
      }

      queueMicrotask(() => {
        this.titleInputRef()?.nativeElement.focus();
      });
    });
  }

  isToolSelected(toolId: ToolId): boolean {
    return this.selectedTools().includes(toolId);
  }

  toggleTool(toolId: ToolId): void {
    this.selectedTools.update((current) =>
      current.includes(toolId)
        ? current.filter((id) => id !== toolId)
        : [...current, toolId],
    );
  }

  addExtraTool(event?: Event): void {
    if (event) {
      event.preventDefault();
    }
    const raw = this.extraToolControl.value.trim();
    if (!raw) {
      return;
    }
    const entries = raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);

    this.extraTools.update((current) => {
      const seen = new Set(current.map((item) => item.toLowerCase()));
      const next = [...current];
      for (const entry of entries) {
        const key = entry.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          next.push(entry);
        }
      }
      return next;
    });
    this.extraToolControl.setValue('');
  }

  removeExtraTool(label: string): void {
    this.extraTools.update((current) => current.filter((item) => item !== label));
  }

  onImageFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.form.controls.image.setValue(reader.result);
        this.form.controls.image.markAsDirty();
      }
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const parsedYear = value.year.trim() ? Number(value.year) : null;
    const editingId = this.state.editingProject()?.id;

    this.state.saveProject({
      id: editingId,
      title: value.title,
      category: value.category,
      year:
        parsedYear !== null && Number.isFinite(parsedYear) ? parsedYear : null,
      tools: this.selectedTools(),
      extraTools: this.extraTools(),
      shortDescriptionFr: value.shortDescriptionFr,
      shortDescriptionEn: value.shortDescriptionEn,
      fullDescriptionFr: value.fullDescriptionFr,
      fullDescriptionEn: value.fullDescriptionEn,
      image: value.image,
      url: value.url.trim() || null,
      repoUrl: value.repoUrl.trim() || null,
    });
  }

  onExportJson(): void {
    const exported = this.state.exportProjectsJson();
    if (exported) {
      this.status.set({
        tone: 'success',
        message: this.state.t().editor.exportedSuccess,
      });
    }
  }

  onImportJsonSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const importedCount = this.state.importProjectsJson(content);
      if (importedCount > 0) {
        this.status.set({
          tone: 'success',
          message: `${this.state.t().editor.importedSuccess} (${importedCount})`,
        });
      } else {
        this.status.set({
          tone: 'error',
          message: this.state.t().editor.importError,
        });
      }
    };
    reader.readAsText(file);
    input.value = '';
  }

  onConfirmReset(): void {
    this.state.resetCustomProjects();
    this.confirmingReset.set(false);
    this.close();
  }

  close(): void {
    this.state.closeEditor();
  }

  onEscape(): void {
    if (this.state.editorOpen()) {
      this.close();
    }
  }
}
