import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-company-list',
  templateUrl: './company-list.component.html',
  styleUrls: ['./company-list.component.css']
})
export class CompanyListComponent implements OnInit {
  searchQuery: string = '';
  selectedSortOption: string = 'name';
  filteredCompanies: any[] = []; // Replace 'any' with your Company interface
  
  // Sample data - replace with your actual data
  companies = [
    { name: 'Global Marketing Solutions', averageRating: 4.0, numberOfEmployees: 100, yearOfEstablishment: '2016-09-25' },
    { name: 'SecureTech Solutions', averageRating: 4.0, numberOfEmployees: 500, yearOfEstablishment: '2020-09-26' },
    { name: 'Tech Innovations Inc.', averageRating: 4.7, numberOfEmployees: 200, yearOfEstablishment: '2000-09-26' },
    { name: 'WebTech Systems', averageRating: 3.8, numberOfEmployees: 500, yearOfEstablishment: '2001-02-06' }
  ];

  ngOnInit(): void {
    this.filterCompanies();
  }

  filterCompanies(): void {
    this.filteredCompanies = this.companies.filter(company =>
      company.name.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
    this.sortCompanies();
  }

  sortCompanies(): void {
    this.filteredCompanies.sort((a, b) => {
      if (this.selectedSortOption === 'name') {
        return a.name.localeCompare(b.name);
      } else {
        return a[this.selectedSortOption] - b[this.selectedSortOption];
      }
    });
  }

  getRatingClass(rating: number | null): string {
    if (rating === null || rating === undefined) {
      return 'rating-na';
    }
    if (rating >= 4) return 'rating-high';
    if (rating >= 2.5) return 'rating-medium';
    return 'rating-low';
  }
}