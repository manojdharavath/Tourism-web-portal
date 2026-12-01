import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { BookingService } from '../booking.service';
import { AnalyticsDashboard } from '../analytics-dashboard/analytics-dashboard';
import { AdminDashboardComponent } from '../admin-dashboard/admin-dashboard';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AnalyticsDashboard, AdminDashboardComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class ProfileComponent implements OnInit {
  isEditing = false;
  showAnalytics = false;
  saveSuccessMsg = '';

  editName = '';
  editEmail = '';
  editMobile = '';
  editCity = '';

  userBookings: any[] = [];

  constructor(
    public authService: AuthService,
    private router: Router,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    if (!this.authService.isLoggedIn) {
      this.router.navigate(['/signin']);
      return;
    }
    this.resetEditForm();
    this.loadMyTickets();
  }

  loadMyTickets() {
    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        if (this.authService.currentUser) {
          const email = (this.authService.currentUser.email || '').toLowerCase();
          this.userBookings = data.filter((b) => (b.contactEmail || '').toLowerCase() === email);
          this.authService.myBookings = this.userBookings;
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading tickets:', err)
    });
  }

  goHome() {
    this.router.navigate(['/']);
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.showAnalytics = false;
      this.resetEditForm();
    }
  }

  resetEditForm() {
    if (this.authService.currentUser) {
      this.editName = this.authService.currentUser.name;
      this.editEmail = this.authService.currentUser.email;
      this.editMobile = this.authService.currentUser.mobile;
      this.editCity = this.authService.currentUser.city || 'Not Provided';
    }
  }

  saveProfile() {
    if (this.authService.currentUser) {
      this.authService.updateProfile({
        name: this.editName,
        email: this.editEmail,
        mobile: this.editMobile,
        city: this.editCity,
      });
    }
    this.isEditing = false;
    this.saveSuccessMsg = 'Profile updated successfully! ✅';
    setTimeout(() => (this.saveSuccessMsg = ''), 3000);
    this.loadMyTickets();
  }
}
