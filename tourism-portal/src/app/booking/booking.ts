import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../auth.service';
import { BookingService } from '../booking.service';
import { DestinationsService } from '../destinations.service';

interface BookingOption {
  name: string;
  time: string;
  duration: string;
  amenities: string;
  seatsLeft: number;
  price: number;
}

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrls: ['./booking.css'],
})
export class BookingComponent implements OnInit, AfterViewInit {
  @ViewChild('statsSection') statsSection!: ElementRef;
  isVisible = false;

  step = 1;
  isLoading = false;

  travelMode = '';
  tripType = 'oneway';

  fromLocation = '';
  toDestination = '';
  travelDate = '';
  returnDate = '';
  travelClass = '';

  hotelType = '';
  checkIn = '';
  checkOut = '';

  packageName = '';
  packageDays = 3;

  adults = 1;
  children = 0;

  passengers: { name: string; age: number | null }[] = [];

  contactName = '';
  email = '';
  mobile = '';

  promoInput = '';
  appliedPromo = '';
  promoMessage = '';
  promoError = false;

  resultSort: 'price-asc' | 'price-desc' | 'name' = 'price-asc';
  results: BookingOption[] = [];
  selectedOption: BookingOption | null = null;

  packageChoices: string[] = [];

  today = new Date().toISOString().split('T')[0];
  cameFromDestination = false;

  notificationMessage = '';
  notificationType: 'success' | 'info' | 'error' = 'info';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService,
    private bookingService: BookingService,
    private destinationsService: DestinationsService
  ) {}

  ngOnInit() {
    this.packageChoices = this.destinationsService
      .getAll()
      .map((d) => `${d.name} Package`);

    this.route.queryParams.subscribe((params) => {
      if (params['destination']) {
        this.toDestination = params['destination'];
        this.packageName = `${params['destination']} Package`;
        if (!this.packageChoices.includes(this.packageName)) {
          this.packageChoices.unshift(this.packageName);
        }
        this.cameFromDestination = true;
      }
    });
  }

  ngAfterViewInit() {
    if (typeof IntersectionObserver === 'undefined') {
      setTimeout(() => (this.isVisible = true), 0);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          this.isVisible = true;
          observer.unobserve(entries[0].target);
        }
      },
      { threshold: 0.1 }
    );

    if (this.statsSection) {
      observer.observe(this.statsSection.nativeElement);
    }
  }

  selectMode(mode: string) {
    this.travelMode = mode;
    if (mode === 'Package' && this.toDestination && !this.packageName) {
      this.packageName = `${this.toDestination} Package`;
    }
    this.step = 2;
  }

  backToModes() {
    this.step = 1;
    this.travelMode = '';
  }

  backToSearch() {
    this.step = 2;
  }

  backToResults() {
    this.step = 3;
  }

  private getTierMultiplier(): number {
    let mult = 1;
    if (['Premium Economy', '3AC', 'AC Seater', '4 Star'].includes(this.travelClass || this.hotelType)) {
      mult = 1.3;
    } else if (['Business', '2AC', 'AC Sleeper', '5 Star', 'Luxury'].includes(this.travelClass || this.hotelType)) {
      mult = 1.65;
    } else if (['1AC', 'Luxury Resort'].includes(this.travelClass || this.hotelType)) {
      mult = 2.0;
    }
    if (this.travelMode === 'Flight' && this.tripType === 'round') {
      mult *= 1.85;
    }
    if (this.travelMode === 'Package') {
      mult *= Math.max(1, this.packageDays / 3);
    }
    return mult;
  }

  searchOptions() {
    this.isLoading = true;
    const mult = this.getTierMultiplier();

    setTimeout(() => {
      const destObj = this.destinationsService.getByName(this.toDestination);
      const base = destObj ? Math.round(destObj.price * 0.45) : 3200;

      if (this.travelMode === 'Flight') {
        this.results = [
          {
            name: 'IndiGo Non-Stop',
            time: '06:45 AM',
            duration: '2h 15m',
            amenities: 'Cabin Bag + Web Check-in',
            seatsLeft: 9,
            price: Math.round(base * 1.15 * mult),
          },
          {
            name: 'Vistara Comfort',
            time: '01:30 PM',
            duration: '2h 10m',
            amenities: 'Complimentary Meal + 15kg Bag',
            seatsLeft: 5,
            price: Math.round(base * 1.38 * mult),
          },
          {
            name: 'Air India Express',
            time: '07:45 PM',
            duration: '2h 30m',
            amenities: 'Extra Legroom + Flexible Change',
            seatsLeft: 12,
            price: Math.round(base * 1.05 * mult),
          },
        ];
      } else if (this.travelMode === 'Train') {
        this.results = [
          {
            name: 'Vande Bharat Express',
            time: '06:00 AM',
            duration: '6h 30m',
            amenities: 'Onboard Catering + Wi-Fi',
            seatsLeft: 14,
            price: Math.round(1450 * mult),
          },
          {
            name: 'Rajdhani Superfast',
            time: '04:15 PM',
            duration: '8h 20m',
            amenities: 'Meals Included + Bedding',
            seatsLeft: 7,
            price: Math.round(1850 * mult),
          },
          {
            name: 'Shatabdi Night Rider',
            time: '10:30 PM',
            duration: '9h 45m',
            amenities: 'Overnight Comfort Berth',
            seatsLeft: 21,
            price: Math.round(1150 * mult),
          },
        ];
      } else if (this.travelMode === 'Bus') {
        this.results = [
          {
            name: 'Volvo 9600 Multi-Axle',
            time: '07:30 AM',
            duration: '7h 00m',
            amenities: 'Charging Port + Live GPS',
            seatsLeft: 11,
            price: Math.round(950 * mult),
          },
          {
            name: 'Zingbus AC Sleeper',
            time: '09:15 PM',
            duration: '8h 30m',
            amenities: 'Blanket + Water + Tracking',
            seatsLeft: 6,
            price: Math.round(1350 * mult),
          },
          {
            name: 'Royal Highway Coach',
            time: '10:45 PM',
            duration: '8h 10m',
            amenities: 'Recliner Lounger',
            seatsLeft: 16,
            price: Math.round(1100 * mult),
          },
        ];
      } else if (this.travelMode === 'Hotel') {
        this.results = [
          {
            name: 'Heritage Boutique Stay',
            time: 'Check-in 12:00 PM',
            duration: `${this.hotelType || 'Comfort'} Room`,
            amenities: 'Breakfast + High-Speed Wi-Fi',
            seatsLeft: 4,
            price: Math.round(base * 0.85 * mult),
          },
          {
            name: 'Grand Courtyard Inn',
            time: 'Check-in 01:00 PM',
            duration: `${this.hotelType || 'Deluxe'} Suite`,
            amenities: 'Pool Access + City View',
            seatsLeft: 6,
            price: Math.round(base * 1.15 * mult),
          },
          {
            name: 'YatraVerse Signature Resort',
            time: 'Check-in 02:00 PM',
            duration: `${this.hotelType || 'Premium'} Villa`,
            amenities: 'All Meals + Airport Pickup',
            seatsLeft: 2,
            price: Math.round(base * 1.45 * mult),
          },
        ];
      } else {
        this.results = [
          {
            name: 'Explorer Curated Tour',
            time: '08:00 AM Pickup',
            duration: `${this.packageDays} Days / ${Math.max(1, this.packageDays - 1)} Nights`,
            amenities: 'Stay + Guided Sightseeing',
            seatsLeft: 8,
            price: Math.round((destObj?.price || 9000) * 0.9 * mult),
          },
          {
            name: 'Signature Comfort Tour',
            time: '09:30 AM Pickup',
            duration: `${this.packageDays} Days / ${Math.max(1, this.packageDays - 1)} Nights`,
            amenities: 'Breakfast & Dinner + Transfers',
            seatsLeft: 5,
            price: Math.round((destObj?.price || 9000) * 1.15 * mult),
          },
          {
            name: 'Royal Luxury Escape',
            time: '10:00 AM Pickup',
            duration: `${this.packageDays} Days / ${Math.max(1, this.packageDays - 1)} Nights`,
            amenities: 'Private Cab + 5-Star Stay + Guide',
            seatsLeft: 3,
            price: Math.round((destObj?.price || 9000) * 1.45 * mult),
          },
        ];
      }

      this.sortResults();
      this.isLoading = false;
      this.step = 3;
      this.showNotification(
        `🎒 Found ${this.results.length} great ${this.travelMode} options for your journey!`,
        'info'
      );
    }, 550);
  }

  sortResults() {
    if (this.resultSort === 'price-asc') {
      this.results = [...this.results].sort((a, b) => a.price - b.price);
    } else if (this.resultSort === 'price-desc') {
      this.results = [...this.results].sort((a, b) => b.price - a.price);
    } else if (this.resultSort === 'name') {
      this.results = [...this.results].sort((a, b) => a.name.localeCompare(b.name));
    }
  }

  selectOption(option: BookingOption) {
    if (!this.authService.isLoggedIn) {
      this.authService.pendingDestination =
        this.toDestination || this.packageName.replace(/ Package$/, '');
      this.router.navigate(['/signin']);
      return;
    }
    this.proceedToPassengerDetails(option);
  }

  proceedToPassengerDetails(option: BookingOption) {
    const total = this.adults + this.children;
    this.selectedOption = option;
    this.passengers = [];

    for (let i = 0; i < total; i++) {
      this.passengers.push({ name: '', age: null });
    }

    const user = this.authService.currentUser;
    this.contactName =
      user.name && user.name !== 'Traveler' && user.name !== 'Awesome Traveler' ? user.name : '';
    this.email = user.email && user.email !== 'user@yatraverse.com' ? user.email : '';
    this.mobile = user.mobile && user.mobile !== 'Not Provided' ? user.mobile : '';

    this.step = 4;
  }

  get baseFare(): number {
    if (!this.selectedOption) return 0;
    const unit = this.selectedOption.price;
    return Math.round(unit * this.adults + unit * 0.7 * this.children);
  }

  get taxesAndFees(): number {
    return Math.round(this.baseFare * 0.05);
  }

  get promoDiscount(): number {
    if (this.appliedPromo === 'MYFIRSTTRAVEL') {
      return Math.round(this.baseFare * 0.1);
    }
    return 0;
  }

  get totalPayable(): number {
    return Math.max(0, this.baseFare + this.taxesAndFees - this.promoDiscount);
  }

  applyPromo() {
    const code = this.promoInput.trim().toUpperCase();
    if (!code) return;

    if (code === 'MYFIRSTTRAVEL') {
      this.appliedPromo = code;
      this.promoError = false;
      this.promoMessage = `✅ Promo ${code} applied! You saved ₹${this.promoDiscount.toLocaleString('en-IN')}.`;
    } else {
      this.promoError = true;
      this.promoMessage = '❌ Invalid code. Try MYFIRSTTRAVEL for 10% OFF.';
    }
  }

  removePromo() {
    this.appliedPromo = '';
    this.promoInput = '';
    this.promoMessage = '';
    this.promoError = false;
  }

  confirmPassengers() {
    const bookingPayload: any = {
      bookingId: 'YATRA-' + (Math.floor(Math.random() * 90000) + 10000),
      travelMode: this.travelMode,
      provider: this.selectedOption ? this.selectedOption.name : 'YatraVerse Standard',
      travelClass: this.travelClass || this.hotelType || 'Standard',
      fromLocation:
        this.travelMode === 'Hotel' || this.travelMode === 'Package'
          ? this.authService.currentUser.city && this.authService.currentUser.city !== 'Not Provided'
            ? this.authService.currentUser.city
            : 'India'
          : this.fromLocation || 'Origin Point',
      destination:
        this.toDestination || this.packageName.replace(/ Package$/, '') || 'Destination',
      date: this.travelDate || this.checkIn || this.today,
      time: this.selectedOption ? this.selectedOption.time : '10:00 AM',
      passengersCount: this.adults + this.children,
      passengerDetails: [...this.passengers],
      contactName: this.contactName,
      contactEmail: this.email,
      contactMobile: this.mobile,
      promoCode: this.appliedPromo || undefined,
      discount: this.promoDiscount,
      price: this.totalPayable,
      status: 'Confirmed',
    };

    this.isLoading = true;

    this.bookingService.submitBookingRequest(bookingPayload).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.authService.addBooking(response || bookingPayload);
        const suffix = response?._savedLocally
          ? ' (Saved in local session cache while backend is offline)'
          : '';
        this.showNotification(
          `🎉 Booking ${bookingPayload.bookingId} Confirmed!${suffix}`,
          'success'
        );
      },
      error: () => {
        this.isLoading = false;
        this.showNotification('⚠️ Could not confirm booking. Please try again.', 'error');
      },
    });
  }

  showNotification(message: string, type: 'success' | 'info' | 'error') {
    this.notificationMessage = message;
    this.notificationType = type;
  }

  closeNotification() {
    const wasSuccess = this.notificationType === 'success';
    this.notificationMessage = '';
    if (wasSuccess) {
      this.router.navigate(['/my-bookings']);
    }
  }
}
