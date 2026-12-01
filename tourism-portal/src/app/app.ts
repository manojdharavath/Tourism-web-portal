import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent implements OnInit {
  isScrolled = false;
  hideNavbar = false;
  menuOpen = false;
  dropdownOpen = false;
  showIntro = true;

  constructor(
    public authService: AuthService,
    private router: Router,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    const alreadySeen = sessionStorage.getItem('yatraverse_intro_seen');
    if (alreadySeen) {
      this.showIntro = false;
      return;
    }
    setTimeout(() => {
      this.skipIntro();
    }, 1400);
  }

  skipIntro() {
    this.showIntro = false;
    sessionStorage.setItem('yatraverse_intro_seen', '1');
  }

  @HostListener('window:scroll')
  onScroll() {
    const currentScroll = window.scrollY;
    this.isScrolled = currentScroll > 60;
    this.hideNavbar = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    } else {
      const target = event.target as HTMLElement;
      if (!target.closest('.profile-dropdown')) {
        this.dropdownOpen = false;
      }
    }
  }

  @HostListener('window:keydown.escape')
  onEscape() {
    this.closeMenu();
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    this.dropdownOpen = false;
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeMenu() {
    this.menuOpen = false;
    this.dropdownOpen = false;
  }

  toggleTheme() {
    this.authService.toggleTheme();
  }

  logout() {
    this.authService.logout();
    this.closeMenu();
    this.router.navigate(['/']);
  }
}