import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { WestComponent } from './west';

describe('WestComponent', () => {
  let component: WestComponent;
  let fixture: ComponentFixture<WestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WestComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(WestComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
