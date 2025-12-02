import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SettingsService, AppSettings } from '@core';
import { TranslateService } from '@ngx-translate/core';
import { ToolsService } from '@shared/services/tools.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-preferences',
  templateUrl: './preferences.component.html',
  styleUrls: ['./preferences.component.scss'],
})
export class PreferencesComponent implements OnInit, OnDestroy {
  preferencesForm!: FormGroup;
  private settingsSubscription?: Subscription;

  // Available options for dropdowns
  themeOptions = [
    { value: 'light', label: 'Світла' },
    { value: 'dark', label: 'Темна' },
    { value: 'auto', label: 'Автоматична' },
  ];

  languageOptions = [
    { value: 'en-US', label: 'English' },
    { value: 'ua-UA', label: 'Українська' },
  ];

  navPosOptions = [
    { value: 'side', label: 'Збоку' },
    { value: 'top', label: 'Зверху' },
  ];

  dirOptions = [
    { value: 'ltr', label: 'Зліва направо' },
    { value: 'rtl', label: 'Справа наліво' },
  ];

  constructor(
    private fb: FormBuilder,
    private settingsService: SettingsService,
    private translate: TranslateService,
    private tools: ToolsService
  ) {}

  ngOnInit(): void {
    // Get current settings
    const currentSettings = this.settingsService.getOptions();

    // Initialize form with current settings
    this.preferencesForm = this.fb.group({
      theme: [currentSettings.theme],
      language: [currentSettings.language],
      navPos: [currentSettings.navPos],
      dir: [currentSettings.dir],
    });
  }

  ngOnDestroy(): void {
    this.settingsSubscription?.unsubscribe();
  }

  /**
   * Save preferences to localStorage and apply changes
   */
  onSave(): void {
    if (this.preferencesForm.valid) {
      const formValues = this.preferencesForm.value;
      const currentSettings = this.settingsService.getOptions();

      // Merge form values with current settings
      const newSettings: AppSettings = {
        ...currentSettings,
        theme: formValues.theme,
        language: formValues.language,
        navPos: formValues.navPos,
        dir: formValues.dir,
      };

      // Save to localStorage via SettingsService
      this.settingsService.setOptions(newSettings);

      // Apply language change
      this.translate.use(formValues.language);

      // Apply theme and direction changes
      this.applyThemeAndDirection(newSettings);

      // Show success notification
      this.tools.showNotification('Налаштування успішно збережено!');

      // Mark form as pristine after save
      this.preferencesForm.markAsPristine();
    }
  }

  /**
   * Cancel changes and reset form to saved values
   */
  onCancel(): void {
    const currentSettings = this.settingsService.getOptions();
    this.preferencesForm.patchValue({
      theme: currentSettings.theme,
      language: currentSettings.language,
      navPos: currentSettings.navPos,
      dir: currentSettings.dir,
    });
    this.preferencesForm.markAsPristine();
  }

  /**
   * Apply theme and direction changes to the DOM
   */
  private applyThemeAndDirection(settings: AppSettings): void {
    const htmlElement = document.querySelector('html');

    // Apply theme
    if (settings.theme === 'auto') {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) {
        htmlElement?.classList.add('theme-dark');
      } else {
        htmlElement?.classList.remove('theme-dark');
      }
    } else if (settings.theme === 'dark') {
      htmlElement?.classList.add('theme-dark');
    } else {
      htmlElement?.classList.remove('theme-dark');
    }

    // Apply direction
    document.body.dir = settings.dir;
  }

  /**
   * Check if form has unsaved changes
   */
  get isDirty(): boolean {
    return this.preferencesForm.dirty;
  }
}
