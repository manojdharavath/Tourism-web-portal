import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { NorthComponent } from './north';

describe('NorthComponent', () => {
  let component: NorthComponent;
  let fixture: ComponentFixture<NorthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NorthComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(NorthComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
