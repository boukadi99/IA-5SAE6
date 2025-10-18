import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Candidature } from '../models/candidature.model';

@Injectable({
  providedIn: 'root'
})
export class CandidatureService {
  private apiUrl = 'http://localhost:8080/application/addApplication';
  private allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  private maxSize = 5 * 1024 * 1024; // 5MB

  constructor(private http: HttpClient) {}

  isAllowedFileType(file: File | null | undefined): boolean {
    if (!file) return false;
    return this.allowedTypes.includes(file.type);
  }

  isAllowedFileSize(file: File | null | undefined): boolean {
    if (!file) return false;
    return file.size <= this.maxSize;
  }

  validate(candidature: Candidature): void {
    if (!candidature) throw new Error('Candidature required');
    if (!candidature.email) throw new Error('Email required');
    if (!candidature.studentId) throw new Error('Student ID required');
    if (!candidature.cv) throw new Error('CV required');
  }

  buildFormData(candidature: Candidature, stageId: number): FormData {
    const fd = new FormData();
    fd.append('email', candidature.email);
    fd.append('studentId', candidature.studentId);
    // cv is stored as any in many components; ensure it's a File-like object
    fd.append('cv', candidature.cv as any);
    fd.append('stageId', String(stageId));
    return fd;
  }

  submitApplication(formData: FormData): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }
}
