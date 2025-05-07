import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RatingService } from '../services/rating.service'; // Import the service

@Component({
  selector: 'app-rate-company',
  templateUrl: './rate-company.component.html',
  styleUrls: ['./rate-company.component.css'],
})
export class RateCompanyComponent implements OnInit {
  companyName: string = ''; // Store the company name
  selectedRating: number = 0; // Store the selected rating

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ratingService: RatingService // Inject RatingService
  ) {}

  ngOnInit(): void {
    // Retrieve the company name from the route parameters
    this.companyName = this.route.snapshot.paramMap.get('companyName') || '';
  }

  // Method to select a rating
  selectRating(rating: number): void {
    this.selectedRating = rating;
  }

  // Method to submit the rating
  submitRating(): void {
    if (this.selectedRating >= 1 && this.selectedRating <= 5) {
      console.log(`Submitting rating for ${this.companyName}: ${this.selectedRating}`);

      // Call the RatingService to send data to the backend
      this.ratingService.createRating(this.companyName, this.selectedRating).subscribe({
        next: (response) => {
          console.log('Rating successfully submitted:', response);
          alert('Rating submitted successfully!');
          this.goBack(); // Navigate back to the company list
        },
        error: (error) => {
          console.error('Error submitting rating:', error);
          alert('Failed to submit rating. Please try again.');
        },
      });
    } else {
      alert('Please select a rating between 1 and 5.');
    }
  }

  // Method to navigate back to the company list
  goBack(): void {
    this.router.navigate(['/']); // Navigate to the home page (company list)
  }
}
