import { Internship } from '../models/internship.model'; // ✅ Add this
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StageService {
  private apiUrl = 'http://localhost:8080/internship/listInternships';

  constructor(private http: HttpClient) {}

  getStages(): Observable<Internship[]> {
    return this.http.get<Internship[]>(this.apiUrl);
  }
}
