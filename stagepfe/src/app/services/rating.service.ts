import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RatingService {
  private apiUrl = '/companies'; // Base URL for the backend API (use relative path so dev server proxy works)

  constructor(private http: HttpClient) {}

  // Method to create a rating
  createRating(companyName: string, rating: number): Observable<any> {
    const url = `${this.apiUrl}/${companyName}/rate`;
    const body = { rating }; // Request body

    // Log the request URL and body for debugging
    console.log('Sending POST request to:', url);
    console.log('Request body:', body);

    // Send POST request with request body
    return this.http.post(url, body);
  }
}