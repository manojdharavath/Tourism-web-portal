import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './signin.html',
  styleUrl: './signin.css',
})
export class SigninComponent {
  viewState: 'signin' | 'signup' | 'mobile' | 'reset' = 'signin';
  userRole: 'user' | 'admin' = 'user';

  authEmail = '';
  authPassword = '';
  authConfirmPassword = '';
  authName = '';
  authMobile = '';
  authCity = '';
  adminKey = '';
  acceptTerms = false;

  showPassword = false;
  showConfirmPassword = false;
  showAdminKey = false;
  isSubmitting = false;

  otpName = '';
  otpPhone = '';
  otpCode = '';
  otpSent = false;

  resetEmail = '';
  resetMobile = '';
  resetNewPassword = '';
  resetConfirmPassword = '';

  authNotice = '';
  authError = '';
  suggestSignup = false;
  suggestSignin = false;

  constructor(private authService: AuthService, private router: Router) {}

  setRole(role: 'user' | 'admin') {
    if (this.viewState !== 'signin') {
      this.userRole = 'user';
      return;
    }
    this.userRole = role;
    this.authError = '';
    this.authNotice = '';
    this.suggestSignup = false;
    this.resetForm();
  }

  switchView(view: 'signin' | 'signup' | 'mobile' | 'reset', keepEmail = false) {
    const savedEmail = keepEmail ? this.authEmail : '';
    this.viewState = view;
    if (view !== 'signin') {
      this.userRole = 'user';
    }
    this.authNotice = '';
    this.authError = '';
    this.suggestSignup = false;
    this.suggestSignin = false;
    this.resetForm();
    if (savedEmail && this.userRole !== 'admin') {
      this.authEmail = savedEmail;
      this.resetEmail = savedEmail;
    }
  }

  resetForm() {
    this.authEmail = '';
    this.authPassword = '';
    this.authConfirmPassword = '';
    this.authName = '';
    this.authMobile = '';
    this.authCity = '';
    this.adminKey = '';
    this.acceptTerms = false;
    this.showPassword = false;
    this.showConfirmPassword = false;
    this.showAdminKey = false;
    this.otpName = '';
    this.otpPhone = '';
    this.otpCode = '';
    this.otpSent = false;
    this.resetEmail = '';
    this.resetMobile = '';
    this.resetNewPassword = '';
    this.resetConfirmPassword = '';
  }

  get passwordStrength(): { label: string; score: number; color: string } {
    const p = this.authPassword || '';
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) score++;
    if (/[@$!%*#?&^_-]/.test(p) || p.length >= 11) score++;

    if (!p) return { label: '', score: 0, color: 'transparent' };
    if (score <= 1) return { label: 'Weak', score: 33, color: '#ef4444' };
    if (score === 2) return { label: 'Medium', score: 66, color: '#f59e0b' };
    return { label: 'Strong', score: 100, color: '#10b981' };
  }

  onSignIn() {
    this.authError = '';
    this.authNotice = '';
    this.suggestSignup = false;
    this.isSubmitting = true;

    this.authService
      .loginWithCredentials(this.authEmail, this.authPassword, this.userRole, this.adminKey)
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (!res.ok) {
            this.authError = res.error || 'Unable to sign in.';
            this.suggestSignup = res.reason === 'not_found';
            return;
          }
          this.navigateAfterLogin(res.user?.role || this.userRole);
        },
        error: () => {
          this.isSubmitting = false;
          this.authError = 'Sign in failed. Please try again.';
        }
      });
  }

  onSignUp() {
    this.authError = '';
    this.authNotice = '';
    this.suggestSignin = false;

    if (this.authPassword !== this.authConfirmPassword) {
      this.authError = 'Passwords do not match!';
      return;
    }

    this.isSubmitting = true;

    this.authService
      .registerUser({
        name: this.authName,
        email: this.authEmail,
        mobile: this.authMobile,
        city: this.authCity,
        password: this.authPassword,
        role: 'user'
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (!res.ok) {
            this.authError = res.error || 'Could not create account.';
            this.suggestSignin = res.reason === 'duplicate_email';
            return;
          }
          this.navigateAfterLogin('user');
        },
        error: () => {
          this.isSubmitting = false;
          this.authError = 'Registration failed. Please try again.';
        }
      });
  }

  onResetPassword() {
    this.authError = '';
    this.authNotice = '';

    if (this.resetNewPassword !== this.resetConfirmPassword) {
      this.authError = 'New passwords do not match.';
      return;
    }

    this.isSubmitting = true;
    this.authService
      .resetPassword(this.resetEmail, this.resetMobile, this.resetNewPassword)
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (!res.ok) {
            this.authError = res.error || 'Could not reset password.';
            return;
          }
          this.authEmail = this.resetEmail;
          this.switchView('signin', true);
          this.authNotice = '✅ Password updated! Please sign in with your new password.';
        },
        error: () => {
          this.isSubmitting = false;
          this.authError = 'Password reset failed.';
        }
      });
  }

  sendOtp() {
    this.authError = '';
    if (this.otpPhone.length === 10) {
      this.otpSent = true;
      this.authNotice = `✅ Demo OTP sent to +91 ${this.otpPhone}. Enter "1234" to verify.`;
    }
  }

  verifyOtp() {
    this.authError = '';
    if (this.otpCode === '1234') {
      const displayName = this.otpName.trim() || 'Mobile Traveler';
      this.authService.login(
        displayName,
        `mobile_${this.otpPhone}@yatraverse.in`,
        this.otpPhone,
        'India',
        'user',
        false
      );
      this.navigateAfterLogin('user');
    } else {
      this.authError = '❌ Invalid OTP! Please enter "1234".';
    }
  }

  private navigateAfterLogin(role: string) {
    if (this.authService.pendingDestination) {
      const dest = this.authService.pendingDestination;
      this.authService.pendingDestination = '';
      this.router.navigate(['/booking'], { queryParams: { destination: dest } });
    } else if (role === 'admin') {
      this.router.navigate(['/admin-dashboard']);
    } else {
      this.router.navigate(['/']);
    }
  }
}
