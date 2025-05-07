import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Location } from '@angular/common';  // Import Location service

@Component({
  selector: 'app-rate-companies',
  templateUrl: './rate-companies.component.html',
  styleUrls: ['./rate-companies.component.css']
})
export class RateCompaniesComponent implements OnInit {
  companies: { name: string }[] = [];  // This will hold the company names
  selectedCompany: string = '';
  rating: number | null = null;

  constructor(
    private router: Router,
    private http: HttpClient,
    private location: Location  // Inject Location service
  ) {}

  ngOnInit(): void {
    // Fetch company names from the backend
    this.loadCompanyNames();
  }

  // Fetch company names from backend
  loadCompanyNames(): void {
    this.http.get<string[]>('http://localhost:8080/companies/fetch-from-internships').subscribe(
      (data) => {
        this.companies = data.map((name) => ({ name }));  // Map the data into the desired format
      },
      (error) => {
        console.error('Error fetching company names:', error);
      }
    );
  }

  // Handle form submission and POST the rating to the backend
  onSubmit(): void {
    if (this.selectedCompany && this.rating !== null && this.rating >= 1 && this.rating <= 5) {
      const params = new HttpParams().set('rating', this.rating.toString());

      this.http.post(`http://localhost:8080/companies/${this.selectedCompany}/rate`, params)
        .subscribe(
          (response) => {
            console.log(`Rating submitted for ${this.selectedCompany}: ${this.rating}`);
            alert('Rating submitted successfully!');
            this.location.back();  // Navigate back to the previous page (Company List)
          },
          (error) => {
            console.error('Error submitting rating:', error);
            alert('Error submitting rating.');
          }
        );
    } else {
      alert('Please select a company and provide a valid rating (1-5).');
    }
  }
}
