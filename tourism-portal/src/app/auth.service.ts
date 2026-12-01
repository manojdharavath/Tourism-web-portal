import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap, timeout } from 'rxjs/operators';

export interface RegisteredUser {
  id?: string;
  name: string;
  email: string;
  mobile: string;
  city: string;
  password: string;
  role: 'user' | 'admin';
  createdAt?: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  reason?: 'duplicate_email' | 'not_found' | 'wrong_password' | 'wrong_role' | 'restricted_admin';
  user?: RegisteredUser;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  isLoggedIn = false;
  pendingDestination = '';
  isDarkMode = false;

  // Dedicated protected Admin credentials (cannot be registered publicly)
  private readonly adminAccount = {
    name: 'Dharavath Manoj',
    email: 'admin@yatraverse.com',
    password: 'ManojAdmin@2026',
    securityKey: 'YATRA-ADMIN-2026',
    mobile: '9704692620',
    city: 'Hyderabad',
  };

  private readonly usersApiUrl =
    typeof window !== 'undefined' && window.location.hostname === 'localhost'
      ? 'http://localhost:3000/users'
      : 'https://tourism-web-portal.onrender.com/users';

  private readonly usersStorageKey = 'yatraverse_users_v4';
  private readonly sessionStorageKey = 'yatraverse_session';
  private readonly authMigrationKey = 'yatraverse_auth_migrated_v4';

  currentUser = {
    name: '',
    email: '',
    mobile: '',
    city: '',
    role: 'user'
  };

  myBookings: any[] = [];
  myWishlist: any[] = [];

  constructor(private router: Router, private http: HttpClient) {
    this.runFreshAuthMigration();
    this.loadSession();
    this.loadTheme();
  }

  // Clear previous sessions, old users, and past local bookings for a fresh start
  private runFreshAuthMigration() {
    if (typeof localStorage === 'undefined') return;
    if (!localStorage.getItem(this.authMigrationKey)) {
      localStorage.removeItem(this.sessionStorageKey);
      localStorage.removeItem('yatraverse_users');
      localStorage.removeItem('yatraverse_users_v2');
      localStorage.removeItem('yatraverse_users_v3');
      localStorage.removeItem('yatraverse_local_bookings');
      localStorage.removeItem('yatraverse_local_bookings_v3');
      localStorage.removeItem('yatraverse_auth_migrated_v2');
      localStorage.removeItem('yatraverse_auth_migrated_v3');
      localStorage.setItem(this.authMigrationKey, '1');
    }
  }

  isAdminVerified(): boolean {
    return (
      this.isLoggedIn &&
      this.currentUser.role === 'admin' &&
      (this.currentUser.email || '').trim().toLowerCase() === this.adminAccount.email
    );
  }

  private getLocalUsers(): RegisteredUser[] {
    try {
      const raw = localStorage.getItem(this.usersStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveLocalUsers(users: RegisteredUser[]) {
    localStorage.setItem(this.usersStorageKey, JSON.stringify(users));
  }

  private fetchAllUsers(): Observable<RegisteredUser[]> {
    const localUsers = this.getLocalUsers();
    return this.http.get<RegisteredUser[]>(this.usersApiUrl).pipe(
      timeout(2000),
      map((remoteUsers) => {
        const merged = [...localUsers];
        for (const ru of remoteUsers || []) {
          const email = (ru.email || '').trim().toLowerCase();
          if (email && !merged.some((lu) => lu.email.trim().toLowerCase() === email)) {
            merged.push(ru);
          }
        }
        return merged;
      }),
      catchError(() => of(localUsers))
    );
  }

  registerUser(userData: {
    name: string;
    email: string;
    mobile: string;
    city: string;
    password: string;
    role?: 'user' | 'admin';
  }): Observable<AuthResult> {
    const normalizedEmail = userData.email.trim().toLowerCase();

    // Prevent anyone from registering the reserved admin email or creating an admin account
    if (normalizedEmail === this.adminAccount.email || userData.role === 'admin') {
      return of<AuthResult>({
        ok: false,
        reason: 'restricted_admin',
        error: 'Admin accounts cannot be created publicly. Please register as a Traveler.'
      });
    }

    return this.fetchAllUsers().pipe(
      switchMap((users) => {
        const duplicate = users.find(
          (u) => (u.email || '').trim().toLowerCase() === normalizedEmail
        );
        if (duplicate) {
          return of<AuthResult>({
            ok: false,
            reason: 'duplicate_email',
            error: 'An account with this email already exists. Please sign in instead.'
          });
        }

        const newUser: RegisteredUser = {
          name: userData.name.trim(),
          email: normalizedEmail,
          mobile: userData.mobile.trim() || 'Not Provided',
          city: userData.city.trim() || 'Not Provided',
          password: userData.password,
          role: 'user',
          createdAt: new Date().toISOString()
        };

        return this.http.post<RegisteredUser>(this.usersApiUrl, newUser).pipe(
          timeout(2000),
          catchError(() => of({ ...newUser, id: `local-user-${Date.now()}` })),
          map((savedUser) => {
            const updatedLocal = [...this.getLocalUsers(), savedUser];
            this.saveLocalUsers(updatedLocal);
            this.login(
              savedUser.name,
              savedUser.email,
              savedUser.mobile,
              savedUser.city,
              'user',
              false
            );
            return { ok: true, user: savedUser };
          })
        );
      })
    );
  }

  loginWithCredentials(
    email: string,
    password: string,
    requestedRole: 'user' | 'admin',
    adminKey: string = ''
  ): Observable<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();

    if (requestedRole === 'admin') {
      if (
        normalizedEmail !== this.adminAccount.email ||
        password !== this.adminAccount.password ||
        adminKey.trim() !== this.adminAccount.securityKey
      ) {
        return of<AuthResult>({
          ok: false,
          reason: 'restricted_admin',
          error: 'Access denied: invalid Admin email, password, or security key.'
        });
      }

      this.login(
        this.adminAccount.name,
        this.adminAccount.email,
        this.adminAccount.mobile,
        this.adminAccount.city,
        'admin',
        false
      );

      return of<AuthResult>({
        ok: true,
        user: {
          name: this.adminAccount.name,
          email: this.adminAccount.email,
          mobile: this.adminAccount.mobile,
          city: this.adminAccount.city,
          password: '',
          role: 'admin'
        }
      });
    }

    if (normalizedEmail === this.adminAccount.email) {
      return of<AuthResult>({
        ok: false,
        reason: 'wrong_role',
        error: 'Please use the Admin tab with your Admin Security Key to access this account.'
      });
    }

    return this.fetchAllUsers().pipe(
      map((users) => {
        const found = users.find(
          (u) => (u.email || '').trim().toLowerCase() === normalizedEmail
        );

        if (!found) {
          return {
            ok: false,
            reason: 'not_found',
            error: 'No account found for this email. Please create an account first.'
          };
        }

        if (found.password !== password) {
          return {
            ok: false,
            reason: 'wrong_password',
            error: 'Incorrect password. Please make sure your password matches.'
          };
        }

        this.login(
          found.name,
          found.email,
          found.mobile,
          found.city,
          'user',
          false
        );

        return { ok: true, user: { ...found, role: 'user' as const } };
      })
    );
  }

  resetPassword(email: string, mobile: string, newPassword: string): Observable<AuthResult> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedMobile = mobile.trim();

    if (normalizedEmail === this.adminAccount.email) {
      return of<AuthResult>({
        ok: false,
        reason: 'restricted_admin',
        error: 'Admin password cannot be reset from the public portal.'
      });
    }

    return this.fetchAllUsers().pipe(
      switchMap((users) => {
        const found = users.find(
          (u) =>
            (u.email || '').trim().toLowerCase() === normalizedEmail &&
            (u.mobile || '').trim() === normalizedMobile
        );

        if (!found) {
          return of<AuthResult>({
            ok: false,
            reason: 'not_found',
            error: 'Email and 10-digit mobile number did not match any registered account.'
          });
        }

        const updatedLocal = this.getLocalUsers().map((u) =>
          u.email.trim().toLowerCase() === normalizedEmail
            ? { ...u, password: newPassword }
            : u
        );
        if (!updatedLocal.some((u) => u.email.trim().toLowerCase() === normalizedEmail)) {
          updatedLocal.push({ ...found, password: newPassword });
        }
        this.saveLocalUsers(updatedLocal);

        if (found.id && !found.id.startsWith('local-')) {
          return this.http
            .patch(`${this.usersApiUrl}/${found.id}`, { password: newPassword })
            .pipe(
              timeout(2000),
              catchError(() => of(found)),
              map(() => ({ ok: true, user: { ...found, password: newPassword } }))
            );
        }

        return of<AuthResult>({ ok: true, user: { ...found, password: newPassword } });
      })
    );
  }

  saveSession() {
    const sessionData = {
      isLoggedIn: this.isLoggedIn,
      currentUser: this.currentUser,
      myBookings: this.myBookings,
      myWishlist: this.myWishlist
    };
    localStorage.setItem(this.sessionStorageKey, JSON.stringify(sessionData));
  }

  loadSession() {
    const data = localStorage.getItem(this.sessionStorageKey);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.isLoggedIn = !!parsed.isLoggedIn;
        this.currentUser = parsed.currentUser || { name: '', email: '', mobile: '', city: '', role: 'user' };
        // Ensure admin role is only honored for the verified admin email
        if (
          this.currentUser.role === 'admin' &&
          (this.currentUser.email || '').toLowerCase() !== this.adminAccount.email
        ) {
          this.currentUser.role = 'user';
        }
        this.myBookings = parsed.myBookings || [];
        this.myWishlist = parsed.myWishlist || [];
      } catch {
        localStorage.removeItem(this.sessionStorageKey);
      }
    }
  }

  loadTheme() {
    const saved = localStorage.getItem('yatraverse_theme');
    this.isDarkMode = saved === 'dark';
    this.applyTheme();
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('yatraverse_theme', this.isDarkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme() {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-mode', this.isDarkMode);
    }
  }

  login(
    name: string,
    email: string,
    mobile: string = '',
    city: string = '',
    role: string = 'user',
    redirect: boolean = true
  ) {
    const normalizedEmail = email.trim().toLowerCase();
    const verifiedAdmin = role === 'admin' && normalizedEmail === this.adminAccount.email;

    this.isLoggedIn = true;
    this.currentUser.name = (name || '').trim() || 'Traveler';
    this.currentUser.email = normalizedEmail;
    this.currentUser.mobile = mobile || 'Not Provided';
    this.currentUser.city = city || 'Not Provided';
    this.currentUser.role = verifiedAdmin ? 'admin' : 'user';
    this.saveSession();

    if (redirect) {
      this.router.navigate([verifiedAdmin ? '/admin-dashboard' : '/profile']);
    }
  }

  logout() {
    this.isLoggedIn = false;
    this.currentUser = { name: '', email: '', mobile: '', city: '', role: 'user' };
    this.myBookings = [];
    this.myWishlist = [];
    this.saveSession();
    this.router.navigate(['/signin']);
  }

  updateProfile(updatedData: any) {
    const oldEmail = (this.currentUser.email || '').trim().toLowerCase();
    this.currentUser.name = updatedData.name;
    this.currentUser.email = (updatedData.email || '').trim().toLowerCase();
    this.currentUser.mobile = updatedData.mobile;
    this.currentUser.city = updatedData.city;
    this.saveSession();

    const updatedUsers = this.getLocalUsers().map((u) =>
      u.email.trim().toLowerCase() === oldEmail
        ? {
            ...u,
            name: this.currentUser.name,
            email: this.currentUser.email,
            mobile: this.currentUser.mobile,
            city: this.currentUser.city
          }
        : u
    );
    this.saveLocalUsers(updatedUsers);
  }

  addBooking(bookingDetails: any) {
    const exists = this.myBookings.some((b) => b.bookingId === bookingDetails.bookingId);
    if (!exists) {
      this.myBookings.unshift(bookingDetails);
      this.saveSession();
    }
  }

  removeBookingLocal(bookingId: string) {
    this.myBookings = this.myBookings.filter(
      (b) => b.bookingId !== bookingId && b.id !== bookingId
    );
    this.saveSession();
  }

  toggleWishlist(destination: any) {
    const index = this.myWishlist.findIndex((item) => item.name === destination.name);
    if (index > -1) {
      this.myWishlist.splice(index, 1);
    } else {
      this.myWishlist.push(destination);
    }
    this.saveSession();
  }

  clearWishlist() {
    this.myWishlist = [];
    this.saveSession();
  }

  isInWishlist(destination: any): boolean {
    return this.myWishlist.some((item) => item.name === destination.name);
  }
}
