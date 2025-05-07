  import { Component, OnInit } from '@angular/core';
  import { ActivatedRoute, Router } from '@angular/router';
  import { HttpClient } from '@angular/common/http';

  @Component({
    selector: 'app-postuler',
    templateUrl: './postuler.component.html',
    styleUrls: ['./postuler.component.css']
  })
  export class PostulerComponent implements OnInit {
    stageId!: number;
    candidature = { email: '', studentId: '', cv: null as any }; // Store file as 'cv' here

    constructor(private route: ActivatedRoute, private router: Router, private http: HttpClient) {}

    ngOnInit(): void {
      this.stageId = Number(this.route.snapshot.paramMap.get('stageId'));
      console.log('Fetched stageId:', this.stageId);  // This should log the correct stageId

    }

    // This method captures the file
    onFileSelected(event: any): void {
      this.candidature.cv = event.target.files[0]; // Save the selected file
    }

    // This method submits the form
    submitForm() {
      const formData = new FormData(); // Create FormData object for file upload
      formData.append('email', this.candidature.email);
      formData.append('studentId', this.candidature.studentId);
      formData.append('cv', this.candidature.cv); // Attach the file
      formData.append('stageId', this.stageId.toString()); // Add stageId

      // Send form data to Spring Boot API
      this.http.post('http://localhost:8080/application/addApplication', formData).subscribe(
        (response) => {
          console.log('Candidature submitted:', response);
          alert('Candidature envoyée avec succès!');
          this.router.navigate(['/stages']); // Redirect to stages list
        },
        (error) => {
          console.error('Error submitting candidature:', error);
        }
      );
    }
  }
