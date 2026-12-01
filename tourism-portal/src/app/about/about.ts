import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DestinationsService } from '../destinations.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class AboutComponent {
  totalDestinations = 0;

  constructor(private destinationsService: DestinationsService) {
    this.totalDestinations = this.destinationsService.getAll().length;
  }
}
