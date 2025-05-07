import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';  // Import FormsModule

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { StageListComponent } from './components/stage-list/stage-list.component';
import { HomeComponent } from './components/home/home.component';
import { PostulerComponent } from './components/postuler/postuler.component';
import { CompanyListComponent } from './components/company-list/company-list.component';
import { RateCompanyComponent } from './rate-company/rate-company.component';
import { RateCompaniesComponent } from './rate-companies/rate-companies.component';

@NgModule({
  declarations: [
    AppComponent,
    StageListComponent,
    HomeComponent,
    PostulerComponent,
    CompanyListComponent,
    RateCompanyComponent,
    RateCompaniesComponent
  ],
  imports: [
    HttpClientModule,
    BrowserModule,
    AppRoutingModule,
    FormsModule  // Add FormsModule here
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
