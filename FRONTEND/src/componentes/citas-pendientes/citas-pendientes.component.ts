import { Component, Input } from '@angular/core';
import { Cita } from '../../modelos/cita.model';

@Component({
  selector: 'app-citas-pendientes',
  standalone: true,
  imports: [],
  templateUrl: './citas-pendientes.component.html',
  styleUrl: './citas-pendientes.component.scss'
})
export class CitasPendientesComponent {
  // Recibe desde dashboard solo las citas en estado pendiente.
  @Input() citasPendientes: Cita[] = [];
}
