import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FiltroCitasComponent } from './filtro.citas.component';

describe('FiltroCitasComponent', () => {
  let component: FiltroCitasComponent;
  let fixture: ComponentFixture<FiltroCitasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FiltroCitasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FiltroCitasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
