import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AllComponent } from './all';

describe('AllComponent', () => {
  let component: AllComponent;
  let fixture: ComponentFixture<AllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllComponent],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();

    fixture = TestBed.createComponent(AllComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter destinations by category and region', () => {
    component.selectedRegion = 'South';
    component.selectedType = 'Hill Station';
    const names = component.filteredDestinations.map((d) => d.name);
    expect(names).toContain('Coorg');
    expect(names).toContain('Ooty');
    expect(names).not.toContain('Manali');
  });

  it('should paginate destinations incrementally for infinite scroll', () => {
    expect(component.visibleDestinations.length).toBe(component.pageSize);
    expect(component.hasMoreDestinations).toBe(true);
  });
});
