import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistorialDeCitasComponent } from './historial-de-citas.component';

describe('HistorialDeCitasComponent', () => {
  let component: HistorialDeCitasComponent;
  let fixture: ComponentFixture<HistorialDeCitasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistorialDeCitasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HistorialDeCitasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
