import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth.service';
import { BookingService } from '../booking.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})
export class AdminDashboardComponent implements OnInit {
  isVisible: boolean = false;
  liveBookings: any[] = [];
  contactMessages: any[] = [];
  isLoadingBookings = true;
  maxMonthlyRevenue = 1;

  private readonly messagesApiUrl =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:3000/messages'
      : 'https://tourism-web-portal.onrender.com/messages';
  private readonly localMessagesKey = 'yatraverse_contact_messages';

  revenueMetrics = {
    total: 0,
    monthlyTotal: 0,
    avgBookingValue: 0,
    totalBookingsCount: 0,
    totalTravelers: 0,
    destinations: [] as { name: string; revenue: number; bookings: number; color: string }[],
    monthlySummary: [] as { month: string; amt: number }[]
  };

  smartRecommendation = {
    type: 'info',
    title: 'Real-Time Revenue Tracking Active',
    desc: 'All metrics update automatically from live customer reservations.',
    action: 'Refresh Live Data'
  };

  modeBreakdown: { mode: string; count: number; revenue: number; pct: number; icon: string }[] = [];

  constructor(
    public authService: AuthService,
    private bookingService: BookingService,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    if (this.authService.isAdminVerified()) {
      this.isVisible = true;
      this.loadLiveBookings();
      this.loadContactMessages();
    } else {
      this.router.navigate(['/signin']);
    }
  }

  private getLocalMessages(): any[] {
    try {
      const raw = localStorage.getItem(this.localMessagesKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  loadContactMessages() {
    const local = this.getLocalMessages();
    this.http
      .get<any[]>(this.messagesApiUrl)
      .pipe(
        timeout(2000),
        map((remote) => {
          const seen = new Set((remote || []).map((m) => m.refId));
          return [...local.filter((m) => !seen.has(m.refId)), ...(remote || [])];
        }),
        catchError(() => of(local))
      )
      .subscribe((msgs) => {
        this.contactMessages = (msgs || []).sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
      });
  }

  deleteMessage(msg: any) {
    const remaining = this.getLocalMessages().filter((m) => m.refId !== msg.refId);
    localStorage.setItem(this.localMessagesKey, JSON.stringify(remaining));
    this.contactMessages = this.contactMessages.filter((m) => m.refId !== msg.refId);

    if (msg.id && !String(msg.id).startsWith('local-')) {
      this.http
        .delete(`${this.messagesApiUrl}/${msg.id}`)
        .pipe(timeout(2000), catchError(() => of(null)))
        .subscribe();
    }
  }

  loadLiveBookings() {
    this.isLoadingBookings = true;
    this.bookingService.getAllBookings().subscribe({
      next: (data) => {
        const bookings = data || [];
        this.liveBookings = bookings;
        this.computeRealTimeMetrics(bookings);
        this.isLoadingBookings = false;
      },
      error: () => {
        this.liveBookings = [];
        this.computeRealTimeMetrics([]);
        this.isLoadingBookings = false;
      }
    });
  }

  private computeRealTimeMetrics(bookings: any[]) {
    const total = bookings.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    const totalTravelers = bookings.reduce((sum, b) => sum + (Number(b.passengersCount) || 1), 0);

    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const monthlyTotal = bookings
      .filter((b) => {
        const dateStr = String(b.date || b.createdAt || '');
        return dateStr.startsWith(currentYearMonth);
      })
      .reduce((sum, b) => sum + (Number(b.price) || 0), 0);

    // Build last 6 months buckets dynamically
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyBuckets: { key: string; month: string; amt: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyBuckets.push({ key, month: monthNames[d.getMonth()], amt: 0 });
    }

    for (const b of bookings) {
      const ym = String(b.date || b.createdAt || '').slice(0, 7);
      const bucket = monthlyBuckets.find((m) => m.key === ym);
      if (bucket) {
        bucket.amt += Number(b.price) || 0;
      }
    }

    this.maxMonthlyRevenue = Math.max(1, ...monthlyBuckets.map((m) => m.amt));

    // Group by destination
    const byDest: Record<string, { revenue: number; bookings: number }> = {};
    for (const b of bookings) {
      const dest = b.destination || 'Other';
      if (!byDest[dest]) byDest[dest] = { revenue: 0, bookings: 0 };
      byDest[dest].revenue += Number(b.price) || 0;
      byDest[dest].bookings += 1;
    }

    const palette = ['#00ff88', '#00d4ff', '#ffcc00', '#ff4b2b', '#a855f7'];
    const destinations = Object.entries(byDest)
      .map(([name, val], idx) => ({
        name,
        revenue: val.revenue,
        bookings: val.bookings,
        color: palette[idx % palette.length]
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // Group by travel mode
    const modeIcons: Record<string, string> = {
      Flight: '✈️',
      Train: '🚆',
      Bus: '🚌',
      Hotel: '🏨',
      Package: '🎒'
    };
    const byMode: Record<string, { count: number; revenue: number }> = {};
    for (const b of bookings) {
      const mode = b.travelMode || 'Other';
      if (!byMode[mode]) byMode[mode] = { count: 0, revenue: 0 };
      byMode[mode].count += 1;
      byMode[mode].revenue += Number(b.price) || 0;
    }
    this.modeBreakdown = Object.entries(byMode)
      .map(([mode, val]) => ({
        mode,
        count: val.count,
        revenue: val.revenue,
        pct: bookings.length ? Math.round((val.count / bookings.length) * 100) : 0,
        icon: modeIcons[mode] || '🎫'
      }))
      .sort((a, b) => b.count - a.count);

    this.revenueMetrics = {
      total,
      monthlyTotal,
      avgBookingValue: bookings.length ? Math.round(total / bookings.length) : 0,
      totalBookingsCount: bookings.length,
      totalTravelers,
      destinations,
      monthlySummary: monthlyBuckets.map(({ month, amt }) => ({ month, amt }))
    };

    if (bookings.length === 0) {
      this.smartRecommendation = {
        type: 'info',
        title: 'Fresh Revenue Ledger Ready',
        desc: 'No active bookings yet. Revenue, monthly charts, and destination shares will populate automatically as new bookings come in.',
        action: '↻ Check Live Bookings'
      };
    } else {
      const top = destinations[0];
      this.smartRecommendation = {
        type: 'urgent',
        title: `Top Performing Destination: ${top.name}`,
        desc: `${top.name} leads with ${top.bookings} live booking(s) generating ₹${top.revenue.toLocaleString('en-IN')} across ${totalTravelers} traveler(s).`,
        action: '↻ Refresh Live Data'
      };
    }
  }

  deleteBooking(booking: any) {
    this.bookingService.cancelBooking(booking.id || '', booking.bookingId).subscribe({
      next: () => {
        this.loadLiveBookings();
      }
    });
  }
}
