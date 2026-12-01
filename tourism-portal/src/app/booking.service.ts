import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private apiUrl =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:3000/bookings'
      : 'https://tourism-web-portal.onrender.com/bookings';

  private localKey = 'yatraverse_local_bookings_v3';

  constructor(private http: HttpClient) {}

  private getLocalBookings(): any[] {
    try {
      const raw = localStorage.getItem(this.localKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveLocalBookings(bookings: any[]) {
    localStorage.setItem(this.localKey, JSON.stringify(bookings));
  }

  // POST: Save to backend with graceful offline/local fallback
  submitBookingRequest(bookingPayload: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, bookingPayload).pipe(
      timeout(2000),
      map((res) => ({ ...res, _savedLocally: false })),
      catchError(() => {
        const localEntry = {
          ...bookingPayload,
          id: bookingPayload.id || `local-${Date.now()}`,
          _savedLocally: true
        };
        const current = this.getLocalBookings();
        current.unshift(localEntry);
        this.saveLocalBookings(current);
        return of(localEntry);
      })
    );
  }

  // GET: Fetch from backend and merge with any locally saved bookings
  getAllBookings(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      timeout(2000),
      map((remote) => {
        const local = this.getLocalBookings();
        const remoteIds = new Set(remote.map((b) => b.bookingId));
        const unsynced = local.filter((b) => !remoteIds.has(b.bookingId));
        return [...unsynced, ...remote];
      }),
      catchError(() => of(this.getLocalBookings()))
    );
  }

  // DELETE: Cancel booking from backend and local cache
  cancelBooking(id: string, bookingId?: string): Observable<any> {
    const remaining = this.getLocalBookings().filter(
      (b) => b.id !== id && (!bookingId || b.bookingId !== bookingId)
    );
    this.saveLocalBookings(remaining);

    if (!id || id.startsWith('local-')) {
      return of({ deleted: true, local: true });
    }

    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      timeout(2000),
      catchError(() => of({ deleted: true, localFallback: true }))
    );
  }
}
