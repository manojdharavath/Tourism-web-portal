import { Component } from '@angular/core';
import { AllComponent } from '../all/all';

@Component({
  selector: 'app-west',
  standalone: true,
  imports: [AllComponent],
  template: `<app-all forcedRegion="West"></app-all>`,
})
export class WestComponent {}
