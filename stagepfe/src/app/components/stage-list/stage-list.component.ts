// stage-list.component.ts
import { Component, OnInit } from '@angular/core';
import { StageService } from 'src/app/services/stage.service';
import { DatePipe } from '@angular/common';  
import { Router } from '@angular/router'; // Import Router

@Component({
  selector: 'app-stage-list',
  templateUrl: './stage-list.component.html',
  styleUrls: ['./stage-list.component.css'],
  providers: [DatePipe]
})
export class StageListComponent implements OnInit {
  stages: any[] = [];
  filteredStages: any[] = [];
  searchQuery: string = '';
  showStages: boolean = true; // control visibility of the internships section for timed display
  private _hideTimeout: any = null;
  
  // Add properties for geolocation
  userLocation: { lat: number, lng: number } | null = null;
  locationStatus: string = '';
  
  // Map of locations to coordinates
  locationCoordinates: { [key: string]: { lat: number, lng: number } } = {
    'London': { lat: 51.5074, lng: -0.1278 },
    'New York': { lat: 40.7128, lng: -74.0060 },
    'Sydney': { lat: -33.8688, lng: 151.2093 },

    // Add more locations as needed based on your data
  };

  constructor(private stageService: StageService, private datePipe: DatePipe, private router: Router) {}

  ngOnInit(): void {
    this.stageService.getStages().subscribe(data => {
      this.stages = data;
      this.filteredStages = data; // show all stages initially
    });
  }


  formatDate(date: string): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || ''; 
  }

  postuler(stageId: number) {
    this.router.navigate(['/postuler', stageId]);  // Redirect to Postuler form
  }

  openLocationInMaps(company: string, location: string): void {
    const query = `${company} ${location}`; // Combine company name and location
    const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(query)}`;
    window.open(mapsUrl, '_blank');  // Open the Maps link in a new tab
  }

  filterStages(): void {
    if (this.searchQuery) {
      this.filteredStages = this.stages.filter(stage => 
        stage.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        stage.company.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        stage.location.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    } else {
      this.filteredStages = this.stages;  // If search is empty, show all stages
    }
    
    // If user location exists, recalculate distances after filtering
    if (this.userLocation) {
      this.calculateDistances();
    }
  }
  
  // Add geolocation methods
  getLocation(): void {
    this.locationStatus = 'Getting your location...';
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.locationStatus = 'Location found! Calculating distances...';
          this.calculateDistances();
        },
        (error) => {
          console.error('Error getting location:', error);
          this.locationStatus = 'Could not access your location.';
        }
      );
    } else {
      this.locationStatus = 'Geolocation is not supported by this browser.';
    }
  }
  
  calculateDistances(): void {
    if (!this.userLocation) return;
    
    this.filteredStages = this.filteredStages.map(stage => {
      const cityCoords = this.locationCoordinates[stage.location];
      if (cityCoords) {
        const distance = this.calculateDistance(
          this.userLocation!.lat,
          this.userLocation!.lng,
          cityCoords.lat,
          cityCoords.lng
        );
        return { ...stage, distance };
      }
      return { ...stage, distance: null };
    });
    
    this.locationStatus = 'Distances calculated successfully!';
    setTimeout(() => {
      this.locationStatus = '';
    }, 3000); // Clear status message after 3 seconds
  }
  
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const distance = R * c; // Distance in km
    return Math.round(distance);
  }
  
  deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }
}