import { Component } from '@angular/core';
import { AllComponent } from '../all/all';

@Component({
  selector: 'app-north',
  standalone: true,
  imports: [AllComponent],
  template: `<app-all forcedRegion="North"></app-all>`,
})
export class NorthComponent {}
