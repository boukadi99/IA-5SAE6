import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateCompaniesComponent } from './rate-companies.component';

describe('RateCompaniesComponent', () => {
  let component: RateCompaniesComponent;
  let fixture: ComponentFixture<RateCompaniesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RateCompaniesComponent]
    });
    fixture = TestBed.createComponent(RateCompaniesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
