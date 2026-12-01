import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SigninComponent } from './signin';
import { AuthService } from '../auth.service';
import { routes } from '../app.routes';

describe('SigninComponent', () => {
  let component: SigninComponent;
  let fixture: ComponentFixture<SigninComponent>;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SigninComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(SigninComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should block duplicate emails, block public admin signup, and verify user & admin logins', () => {
    localStorage.setItem(
      'yatraverse_users_v4',
      JSON.stringify([
        {
          id: 'local-1',
          name: 'Manoj Kumar',
          email: 'manoj@test.com',
          mobile: '9876543210',
          city: 'Hyderabad',
          password: 'Password1',
          role: 'user',
        },
      ])
    );

    let adminSignupRes: any;
    authService
      .registerUser({
        name: 'Hacker',
        email: 'admin@yatraverse.com',
        mobile: '9999999999',
        city: 'Delhi',
        password: 'Password1',
        role: 'admin',
      })
      .subscribe((r) => (adminSignupRes = r));
    expect(adminSignupRes.ok).toBe(false);
    expect(adminSignupRes.reason).toBe('restricted_admin');

    let dupRes: any;
    authService
      .registerUser({
        name: 'Another User',
        email: 'MANOJ@test.com',
        mobile: '9876543211',
        city: 'Delhi',
        password: 'Password2',
        role: 'user',
      })
      .subscribe((r) => (dupRes = r));
    httpMock.expectOne('http://localhost:3000/users').flush([]);

    expect(dupRes.ok).toBe(false);
    expect(dupRes.reason).toBe('duplicate_email');

    let badPassRes: any;
    authService
      .loginWithCredentials('manoj@test.com', 'WrongPass1', 'user')
      .subscribe((r) => (badPassRes = r));
    httpMock.expectOne('http://localhost:3000/users').flush([]);

    expect(badPassRes.ok).toBe(false);
    expect(badPassRes.reason).toBe('wrong_password');

    // User Sign In via component
    let navPath: any;
    const origNavigate = router.navigate.bind(router);
    router.navigate = ((commands: any[]) => {
      navPath = commands;
      return origNavigate(commands);
    }) as any;

    component.setRole('user');
    component.authEmail = 'manoj@test.com';
    component.authPassword = 'Password1';
    component.onSignIn();
    httpMock.expectOne('http://localhost:3000/users').flush([]);

    expect(authService.isLoggedIn).toBe(true);
    expect(authService.currentUser.name).toBe('Manoj Kumar');
    expect(navPath).toEqual(['/']);

    // Admin Sign In via component with wrong key vs valid key
    component.setRole('admin');
    component.authEmail = 'admin@yatraverse.com';
    component.authPassword = 'ManojAdmin@2026';
    component.adminKey = 'WRONG-KEY';
    component.onSignIn();
    expect(component.authError).toContain('Access denied');

    component.adminKey = 'YATRA-ADMIN-2026';
    component.onSignIn();
    expect(authService.isAdminVerified()).toBe(true);
    expect(navPath).toEqual(['/admin-dashboard']);
  });
});
