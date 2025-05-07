import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { StageListComponent } from './components/stage-list/stage-list.component';
import { PostulerComponent } from './components/postuler/postuler.component';
import { CompanyListComponent } from './components/company-list/company-list.component';  // Import CompanyListComponent
import { RateCompanyComponent } from './rate-company/rate-company.component';
import { RateCompaniesComponent } from './rate-companies/rate-companies.component';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeComponent },
  { path: 'stages', component: StageListComponent },
  { path: 'postuler/:stageId', component: PostulerComponent },
  { path: 'companies', component: CompanyListComponent },
  { path: 'rate/:companyName', component: RateCompanyComponent },
  { path: 'rate-companies', component: RateCompaniesComponent },

   // Add this route
  { path: '**', redirectTo: 'home' }
   // Wildcard route should be at the end
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }