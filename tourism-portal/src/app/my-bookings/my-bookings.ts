import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { BookingService } from '../booking.service';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css',
})
export class MyBookingsComponent implements OnInit {
  selectedTicket: any = null;
  confirmCancelTicket: any = null;
  isLoading = true;
  searchQuery = '';
  modeFilter = 'All';
  statusBanner = '';

  constructor(
    public authService: AuthService,
    private router: Router,
    private bookingService: BookingService
  ) {}

  ngOnInit() {
    this.refreshBookings();
  }

  refreshBookings() {
    this.isLoading = true;
    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        const userEmail = (this.authService.currentUser.email || '').toLowerCase();
        const serverTickets = data.filter(
          (b) => (b.contactEmail || '').toLowerCase() === userEmail
        );

        // Preserve any local session tickets not yet returned by server
        const seenIds = new Set(serverTickets.map((t) => t.bookingId));
        const localOnly = this.authService.myBookings.filter(
          (b) => !seenIds.has(b.bookingId) && (b.contactEmail || '').toLowerCase() === userEmail
        );

        this.authService.myBookings = [...localOnly, ...serverTickets];
        this.authService.saveSession();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  get filteredBookings(): any[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.authService.myBookings.filter((b) => {
      const modeOk = this.modeFilter === 'All' || b.travelMode === this.modeFilter;
      const queryOk =
        !q ||
        (b.destination || '').toLowerCase().includes(q) ||
        (b.bookingId || '').toLowerCase().includes(q) ||
        (b.provider || '').toLowerCase().includes(q);
      return modeOk && queryOk;
    });
  }

  requestCancel(trip: any) {
    this.confirmCancelTicket = trip;
  }

  dismissCancel() {
    this.confirmCancelTicket = null;
  }

  confirmCancel() {
    const trip = this.confirmCancelTicket;
    if (!trip) return;
    this.confirmCancelTicket = null;

    this.bookingService.cancelBooking(trip.id || '', trip.bookingId).subscribe({
      next: () => {
        this.authService.removeBookingLocal(trip.bookingId);
        if (this.selectedTicket?.bookingId === trip.bookingId) {
          this.selectedTicket = null;
        }
        this.statusBanner = `Booking ${trip.bookingId} has been cancelled.`;
        setTimeout(() => (this.statusBanner = ''), 3500);
      },
    });
  }

  goHome() {
    this.router.navigate(['/']);
  }

  viewTicket(trip: any) {
    this.selectedTicket = trip;
  }

  closeTicket() {
    this.selectedTicket = null;
  }

  printTicket() {
    window.print();
  }
}
