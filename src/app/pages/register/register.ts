import { CommonModule } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth/auth';

type Role = 'Farmer' | string;

type RegisterAddress = {
  Latitude: number;
  Longitude: number;
  IsDefault?: boolean;
  Label?: number;
};

@Component({
  selector: 'app-register',
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register implements OnDestroy {
  private readonly authService = inject(Auth);
  private readonly router = inject(Router);

  readonly fullNamePattern = /^[\p{L}]+(?: [\p{L}'-]+)*$/u;
  readonly userNamePattern = /^[a-zA-Z0-9._]{3,20}$/;
  readonly emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\.[a-zA-Z]{2,})*$/;
  readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  selectedRole: Role = 'Farmer';
  imageFile: File | null = null;
  imagePreviewUrl: string | null = null;
  locationError = '';
  locationSuccess = false;
  isSubmitting = false;

  setRole(role: Role): void {
    this.selectedRole = role;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const selectedFile = input.files?.[0] ?? null;

    if (selectedFile) {
      this.updateSelectedImage(selectedFile);
      return;
    }

    this.removeSelectedImage(input);
  }

  removeSelectedImage(input?: HTMLInputElement | null): void {
    this.imageFile = null;
    this.revokeImagePreview();

    if (input) {
      input.value = '';
    }
  }

  onSubmit(form: NgForm): void {
    if (this.shouldStopSubmission(form)) {
      return;
    }

    this.prepareForSubmission();

    if (!this.browserSupportsGeolocation()) {
      this.handleLocationError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const address = this.buildAddressFromLocation(form, position);
        this.locationSuccess = true;
        this.submitRegistration(form, address);
      },
      () => {
        this.handleLocationError('Location access is required to create your account');
      },
    );
  }

  private shouldStopSubmission(form: NgForm): boolean {
    return form.invalid || this.isSubmitting;
  }

  private prepareForSubmission(): void {
    this.locationError = '';
    this.locationSuccess = false;
    this.isSubmitting = true;
  }

  private browserSupportsGeolocation(): boolean {
    return typeof navigator !== 'undefined' && 'geolocation' in navigator;
  }

  private buildAddressFromLocation(form: NgForm, position: GeolocationPosition): RegisterAddress {
    return {
      ...(form.value.Addresses ?? {}),
      Latitude: position.coords.latitude,
      Longitude: position.coords.longitude,
    };
  }

  private submitRegistration(form: NgForm, address: RegisterAddress): void {
    const formData = this.buildRegistrationFormData(form, address);

    this.authService.Register(formData).subscribe({
      next: (response) => this.handleRegisterSuccess(response),
      error: (error) => this.handleRegisterError(error),
    });
  }

  private buildRegistrationFormData(form: NgForm, address: RegisterAddress): FormData {
    const formValue = form.value;
    const formData = new FormData();

    formData.append('FullName', formValue.FullName);
    formData.append('UserName', formValue.UserName);
    formData.append('Email', formValue.Email);
    formData.append('Password', formValue.Password);
    formData.append('ConfirmedPassword', formValue.ConfirmedPassword);
    formData.append('Role', this.selectedRole);
    formData.append('Addresses.Latitude', String(address.Latitude));
    formData.append('Addresses.Longitude', String(address.Longitude));
    formData.append('Addresses.IsDefault', String(address.IsDefault ?? false));
    formData.append('Addresses.Label', String(address.Label ?? 0));

    if (this.imageFile) {
      formData.append('ImageFile', this.imageFile);
    }

    return formData;
  }

  private handleRegisterSuccess(response: unknown): void {
    this.isSubmitting = false;
    console.log('Registered successfully', response);
    this.router.navigate(['/login'], {
      queryParams: {
        message: 'Registration successful! Please log in.',
      },
    });
  }

  private handleRegisterError(error: any): void {
    this.isSubmitting = false;
    console.error('Registration failed', error);
    console.error('Error details:', error.error);
  }

  private handleLocationError(message: string): void {
    this.locationError = message;
    this.isSubmitting = false;
  }

  private updateSelectedImage(file: File): void {
    this.revokeImagePreview();
    this.imageFile = file;
    this.imagePreviewUrl = URL.createObjectURL(file);
  }

  private revokeImagePreview(): void {
    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
      this.imagePreviewUrl = null;
    }
  }

  ngOnDestroy(): void {
    this.revokeImagePreview();
  }
}
