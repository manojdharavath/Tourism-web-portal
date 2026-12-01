import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { Destination, DestinationsService } from '../destinations.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent implements OnInit {
  toastMessage: string = '';
  isToastVisible: boolean = false;
  toastTimeout: any;

  heroSearch = '';
  popularPlaces: Destination[] = [];
  totalDestinationsCount = 0;

  travelStyles = [
    { label: 'Hill Stations', type: 'Hill Station', icon: '🏔️' },
    { label: 'Beaches', type: 'Beach', icon: '🏖️' },
    { label: 'Heritage', type: 'Heritage', icon: '🏰' },
    { label: 'Pilgrimage', type: 'Pilgrimage', icon: '🛕' },
    { label: 'Wildlife', type: 'Wildlife', icon: '🐅' },
  ];

  regions = [
    {
      name: 'North India',
      route: '/destinations/north',
      tag: 'Snow Peaks, Sacred Ghats & Mughal Wonders',
      image: '/destinations/ladakh.jpg',
      highlights: ['Manali', 'Leh–Ladakh', 'Taj Mahal'],
      count: 0,
    },
    {
      name: 'South India',
      route: '/destinations/south',
      tag: 'Misty Coffee Hills, Temples & Backwaters',
      image: '/destinations/kerala.jpg',
      highlights: ['Kerala', 'Coorg', 'Hampi'],
      count: 0,
    },
    {
      name: 'West India',
      route: '/destinations/west',
      tag: 'Royal Palaces, Desert Dunes & Sunlit Coasts',
      image: '/destinations/jaipur.jpg',
      highlights: ['Jaipur', 'Goa', 'Jaisalmer'],
      count: 0,
    },
    {
      name: 'East India',
      route: '/destinations/east',
      tag: 'Tea Gardens, Living Bridges & Tropical Reefs',
      image: '/destinations/shillong.jpg',
      highlights: ['Darjeeling', 'Shillong', 'Neil Island'],
      count: 0,
    },
  ];

  faqs = [
    {
      q: 'How do I cancel or manage a booking?',
      a: 'Open "My Bookings" from your profile menu anytime to view your digital pass or cancel a trip with one click.',
      open: true,
    },
    {
      q: 'Can I save destinations to plan later?',
      a: 'Yes! Tap the heart icon on any destination card to save it to your Wishlist, then launch the booking wizard directly from there.',
      open: false,
    },
    {
      q: 'Are there any first-time booking discounts?',
      a: 'Apply promo code MYFIRSTTRAVEL during checkout in the Book Tour wizard to get an instant 10% discount.',
      open: false,
    },
    {
      q: 'Can I book for a family or group?',
      a: 'Absolutely! You can add up to 10 adults and 10 children in a single booking flow with individual passenger details.',
      open: false,
    },
  ];

  constructor(
    public authService: AuthService,
    private destinationsService: DestinationsService,
    private router: Router
  ) {}

  ngOnInit() {
    this.popularPlaces = this.destinationsService.getPopular(8);
    this.totalDestinationsCount = this.destinationsService.getAll().length;
    this.regions = this.regions.map((r) => {
      const regionKey = r.name.split(' ')[0] as 'North' | 'South' | 'West' | 'East';
      return {
        ...r,
        count: this.destinationsService.getByRegion(regionKey).length,
      };
    });
  }

  searchDestinations() {
    const query = this.heroSearch.trim();
    if (query) {
      this.router.navigate(['/destinations'], { queryParams: { search: query } });
    } else {
      this.router.navigate(['/destinations']);
    }
  }

  exploreCategory(type: string) {
    this.router.navigate(['/destinations'], { queryParams: { type } });
  }

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  showToast(message: string) {
    this.toastMessage = message;
    this.isToastVisible = true;
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => (this.isToastVisible = false), 3000);
  }

  toggleWishlist(event: Event, place: Destination) {
    event.stopPropagation();
    event.preventDefault();

    if (!this.authService.isLoggedIn) {
      this.showToast('⚠️ Please Sign In to save trips!');
      setTimeout(() => this.router.navigate(['/signin']), 1500);
      return;
    }

    this.authService.toggleWishlist(place);
    this.showToast(
      this.authService.isInWishlist(place)
        ? `❤️ ${place.name} added to wishlist!`
        : `🤍 ${place.name} removed from wishlist!`
    );
  }
}
