import { Component } from '@angular/core';
import { AllComponent } from '../all/all';

@Component({
  selector: 'app-south',
  standalone: true,
  imports: [AllComponent],
  template: `<app-all forcedRegion="South"></app-all>`,
})
export class SouthComponent {}
