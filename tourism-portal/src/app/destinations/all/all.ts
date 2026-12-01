import { Component, Input, OnInit, AfterViewInit, OnDestroy, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../auth.service';
import { Destination, DestinationRegion, DestinationsService } from '../../destinations.service';

@Component({
  selector: 'app-all',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './all.html',
  styleUrl: './all.css',
})
export class AllComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() forcedRegion: DestinationRegion | 'All' = 'All';
  @ViewChild('scrollSentinel') scrollSentinel?: ElementRef;

  searchText = '';
  selectedType = 'All';
  selectedRegion: DestinationRegion | 'All' = 'All';
  selectedSort = '';
  selectedRatingFilter = '';
  selectedPriceFilter = '';

  readonly pageSize = 6;
  displayedCount = 6;
  isLoadingMore = false;
  private loadMoreTimer: any;
  private observer?: IntersectionObserver;

  selectedPlace: Destination | null = null;

  toastMessage: string = '';
  toastTimeout: any;

  destinations: Destination[] = [];
  readonly regions: (DestinationRegion | 'All')[] = ['All', 'North', 'South', 'West', 'East'];
  readonly categories = ['All', 'Hill Station', 'Beach', 'Heritage', 'Pilgrimage', 'Wildlife'];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public authService: AuthService,
    private destinationsService: DestinationsService
  ) {}

  ngOnInit() {
    this.destinations = this.destinationsService.getAll();

    if (this.forcedRegion !== 'All') {
      this.selectedRegion = this.forcedRegion;
    }

    this.route.queryParams.subscribe((params) => {
      if (params['search'] !== undefined) {
        this.searchText = params['search'];
      }
      if (params['type']) {
        this.selectedType = params['type'];
      }
      if (params['region'] && this.forcedRegion === 'All') {
        this.selectedRegion = params['region'] as DestinationRegion | 'All';
      }
      this.displayedCount = this.pageSize;
    });
  }

  ngAfterViewInit() {
    if (typeof IntersectionObserver !== 'undefined' && this.scrollSentinel) {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && this.hasMoreDestinations && !this.isLoadingMore) {
            this.loadMoreDestinations();
          }
        },
        { rootMargin: '220px' }
      );
      this.observer.observe(this.scrollSentinel.nativeElement);
    }
  }

  ngOnDestroy() {
    this.observer?.disconnect();
    if (this.loadMoreTimer) {
      clearTimeout(this.loadMoreTimer);
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (!this.hasMoreDestinations || this.isLoadingMore) return;
    const scrollPos = window.innerHeight + window.scrollY;
    const threshold = document.documentElement.scrollHeight - 280;
    if (scrollPos >= threshold) {
      this.loadMoreDestinations();
    }
  }

  @HostListener('window:keydown.escape')
  onEscape() {
    this.closeDetails();
  }

  get visibleDestinations(): Destination[] {
    return this.filteredDestinations.slice(0, this.displayedCount);
  }

  get hasMoreDestinations(): boolean {
    return this.displayedCount < this.filteredDestinations.length;
  }

  onFilterChanged() {
    this.displayedCount = this.pageSize;
  }

  loadMoreDestinations() {
    if (!this.hasMoreDestinations || this.isLoadingMore) return;
    this.isLoadingMore = true;
    this.loadMoreTimer = setTimeout(() => {
      this.displayedCount = Math.min(
        this.displayedCount + this.pageSize,
        this.filteredDestinations.length
      );
      this.isLoadingMore = false;
    }, 280);
  }

  get pageTitle(): string {
    if (this.forcedRegion !== 'All') {
      return `Explore ${this.forcedRegion} India 🧭`;
    }
    return 'Explore Destinations ✈️';
  }

  get pageSubtitle(): string {
    const subtitles: Record<string, string> = {
      All: 'Discover curated hill stations, beaches, heritage wonders, pilgrimages, and wildlife reserves.',
      North: 'Snowy Himalayan valleys, sacred river ghats, and iconic Mughal & Bundela heritage.',
      South: 'Misty coffee & tea hills, ancient temple corridors, serene coasts, and backwaters.',
      West: 'Royal desert forts, vibrant coastlines, island cities, and wildlife sanctuaries.',
      East: 'Eastern Himalayan monasteries, tea gardens, living root bridges, and tropical islands.',
    };
    return subtitles[this.selectedRegion] || subtitles['All'];
  }

  get hasActiveFilters(): boolean {
    return !!(
      this.searchText.trim() ||
      this.selectedType !== 'All' ||
      (this.forcedRegion === 'All' && this.selectedRegion !== 'All') ||
      this.selectedSort ||
      this.selectedRatingFilter ||
      this.selectedPriceFilter
    );
  }

  resetFilters() {
    this.searchText = '';
    this.selectedType = 'All';
    if (this.forcedRegion === 'All') {
      this.selectedRegion = 'All';
    }
    this.selectedSort = '';
    this.selectedRatingFilter = '';
    this.selectedPriceFilter = '';
    this.displayedCount = this.pageSize;
  }

  getCategoryCount(category: string): number {
    return this.destinations.filter((d) => {
      const regionMatch = this.selectedRegion === 'All' || d.region === this.selectedRegion;
      const categoryMatch = category === 'All' || d.type === category;
      return regionMatch && categoryMatch;
    }).length;
  }

  openDetails(place: Destination) {
    this.selectedPlace = place;
  }

  closeDetails() {
    this.selectedPlace = null;
  }

  showToast(message: string) {
    this.toastMessage = message;
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = setTimeout(() => {
      this.toastMessage = '';
    }, 3000);
  }

  toggleWishlist(place: Destination, event?: Event) {
    event?.stopPropagation();
    if (!this.authService.isLoggedIn) {
      this.showToast('⚠️ Please Sign In to save trips!');
      setTimeout(() => this.router.navigate(['/signin']), 1500);
      return;
    }

    this.authService.toggleWishlist(place);
    if (this.authService.isInWishlist(place)) {
      this.showToast(`❤️ ${place.name} added to Wishlist!`);
    } else {
      this.showToast(`🤍 ${place.name} removed from Wishlist`);
    }
  }

  bookTour(place: Destination) {
    this.closeDetails();
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/booking'], {
        queryParams: { destination: place.name },
      });
    } else {
      this.showToast('⚠️ Please sign in to book a tour!');
      this.authService.pendingDestination = place.name;
      setTimeout(() => this.router.navigate(['/signin']), 1500);
    }
  }

  viewOnMap(place: Destination) {
    const query = encodeURIComponent(`${place.name}, ${place.location}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
    window.open(url, '_blank');
  }

  get filteredDestinations(): Destination[] {
    let results = [...this.destinations];

    if (this.selectedRegion !== 'All') {
      results = results.filter((p) => p.region === this.selectedRegion);
    }

    if (this.searchText.trim()) {
      const q = this.searchText.trim().toLowerCase();
      results = results.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.famousFor.toLowerCase().includes(q) ||
          p.short.toLowerCase().includes(q) ||
          p.nearbyPlaces.some((n) => n.toLowerCase().includes(q))
      );
    }

    if (this.selectedType !== 'All') {
      results = results.filter((p) => p.type === this.selectedType);
    }

    if (this.selectedRatingFilter === '4+') {
      results = results.filter((p) => p.popularity >= 4);
    } else if (this.selectedRatingFilter === '4.8+') {
      results = results.filter((p) => p.rating >= 4.8);
    } else if (this.selectedRatingFilter === '5') {
      results = results.filter((p) => p.popularity === 5);
    }

    if (this.selectedPriceFilter === 'budget') {
      results = results.filter((p) => p.price <= 8000);
    } else if (this.selectedPriceFilter === 'mid') {
      results = results.filter((p) => p.price > 8000 && p.price <= 15000);
    } else if (this.selectedPriceFilter === 'luxury') {
      results = results.filter((p) => p.price > 15000);
    }

    if (this.selectedSort === 'high') {
      results.sort((a, b) => b.popularity - a.popularity || b.rating - a.rating);
    } else if (this.selectedSort === 'price-low') {
      results.sort((a, b) => a.price - b.price);
    } else if (this.selectedSort === 'price-high') {
      results.sort((a, b) => b.price - a.price);
    } else if (this.selectedSort === 'name') {
      results.sort((a, b) => a.name.localeCompare(b.name));
    }

    return results;
  }
}
