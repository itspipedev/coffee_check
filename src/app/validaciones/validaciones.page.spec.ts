import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ValidacionesPage } from './validaciones.page';

describe('ValidacionesPage', () => {
  let component: ValidacionesPage;
  let fixture: ComponentFixture<ValidacionesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ValidacionesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
