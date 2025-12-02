import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatStepper } from '@angular/material/stepper';
import { AccountService } from '@core/services/account.service';
import { SettingsService } from '@core/bootstrap/settings.service';
import { TranslateService } from '@ngx-translate/core';
import { DOCUMENT } from '@angular/common';
import { Inject } from '@angular/core';

@Component({
  selector: 'app-profile-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
})
export class AccountSettingsComponent {
  isLinear = true;
  currentPassword: FormGroup;
  newPassword: FormGroup;
  error = '';
  done = '';

  // User preferences
  selectedTheme: 'light' | 'dark' | 'auto' = 'dark';
  selectedLanguage = 'en-US';

  // Available options
  themes = [
    { value: 'light', label: 'settings.theme.light' },
    { value: 'dark', label: 'settings.theme.dark' },
    { value: 'auto', label: 'settings.theme.auto' },
  ];

  languages = [
    { value: 'en-US', label: 'English' },
    { value: 'ua-UA', label: 'Українська' },
  ];

  private htmlElement!: HTMLHtmlElement;

  constructor(
    private formBuilder: FormBuilder,
    private accountService: AccountService,
    private settingsService: SettingsService,
    private translate: TranslateService,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.currentPassword = this.formBuilder.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
    this.newPassword = this.formBuilder.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirm: ['', [Validators.required, Validators.minLength(6)]],
      },
      { validator: this.checkPasswords }
    );

    this.htmlElement = this.document.querySelector('html')!;
  }

  ngOnInit() {
    // Load current settings from SettingsService
    const currentSettings = this.settingsService.getOptions();
    this.selectedTheme = currentSettings.theme;
    this.selectedLanguage = currentSettings.language;
  }

  checkPasswords(group: FormGroup) {
    const pass = group.controls.password.value;
    const confirmPass = group.controls.confirm.value;
    if (pass === confirmPass) {
      return null;
    }

    return group.controls.confirm.setErrors({ MatchPassword: true });
  }

  onSubmit(stepper: MatStepper) {
    const current = this.currentPassword.get('password')?.value;
    const newPassword = this.newPassword.get('password')?.value;
    const confirm = this.newPassword.get('confirm')?.value;

    this.accountService.changePassword(current, newPassword, confirm).subscribe(() => {
      stepper.next();
    });
  }

  /**
   * Handle theme change
   * Updates the theme in settings and applies it to the DOM
   */
  onThemeChange(theme: 'light' | 'dark' | 'auto') {
    this.selectedTheme = theme;

    // Get current settings
    const currentSettings = this.settingsService.getOptions();

    // Update theme setting
    currentSettings.theme = theme;

    // Handle auto theme
    if (theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const isSystemDark = mediaQuery.matches;
      const actualTheme = isSystemDark ? 'dark' : 'light';
      this.applyTheme(actualTheme);
    } else {
      this.applyTheme(theme);
    }

    // Save to localStorage via SettingsService
    this.settingsService.setOptions(currentSettings);
  }

  /**
   * Apply theme to the DOM
   */
  private applyTheme(theme: 'light' | 'dark') {
    if (theme === 'dark') {
      this.htmlElement.classList.add('theme-dark');
    } else {
      this.htmlElement.classList.remove('theme-dark');
    }
  }

  /**
   * Handle language change
   * Updates the language in settings and applies it via TranslateService
   */
  onLanguageChange(language: string) {
    this.selectedLanguage = language;

    // Update language via TranslateService
    this.translate.use(language);

    // Save to localStorage via SettingsService
    this.settingsService.setLanguage(language);
  }
}
