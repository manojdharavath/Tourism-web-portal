import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { EastComponent } from './east';

describe('EastComponent', () => {
  let component: EastComponent;
  let fixture: ComponentFixture<EastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EastComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(EastComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
