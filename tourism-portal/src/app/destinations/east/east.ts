import { Component } from '@angular/core';
import { AllComponent } from '../all/all';

@Component({
  selector: 'app-east',
  standalone: true,
  imports: [AllComponent],
  template: `<app-all forcedRegion="East"></app-all>`,
})
export class EastComponent {}
