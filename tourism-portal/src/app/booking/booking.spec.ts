import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { BookingComponent } from './booking';

describe('BookingComponent', () => {
  let component: BookingComponent;
  let fixture: ComponentFixture<BookingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(BookingComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate promo discount for MYFIRSTTRAVEL', () => {
    component.selectedOption = {
      name: 'Test Express',
      time: '08:00 AM',
      duration: '2h',
      amenities: 'Wi-Fi',
      seatsLeft: 5,
      price: 2000,
    };
    component.adults = 2;
    component.children = 0;
    component.promoInput = 'myfirsttravel';
    component.applyPromo();

    expect(component.baseFare).toBe(4000);
    expect(component.taxesAndFees).toBe(200);
    expect(component.promoDiscount).toBe(400);
    expect(component.totalPayable).toBe(3800);
  });
});
