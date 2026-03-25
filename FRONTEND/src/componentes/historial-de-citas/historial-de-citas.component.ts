import { Component, Input, Output } from '@angular/core';
import { Cita } from '../../modelos/cita.model';
import { EstadoFiltro, FiltroComponent} from '../filtro/filtro.component';


//Tipo de filtro


@Component({
  selector: 'app-historial-de-citas',
  standalone: true,
  imports: [FiltroComponent],
  templateUrl: './historial-de-citas.component.html',
  styleUrl: './historial-de-citas.component.scss'
})
export class HistorialDeCitasComponent {

  //Historial recibido desde dashboard
  @Input() citas: Cita[] = [];

  //Estado actual del filtro
  estadoSeleccionado: EstadoFiltro = 'todas';

  //Recibe el cambio desde el componente de filtro
  onEstadoCambiado(estado: EstadoFiltro): void {
    this.estadoSeleccionado = estado;
  }

  //Citas resultantes según el filtro
  get citasFiltradas(): Cita[]{
    if(this.estadoSeleccionado === 'todas') return this.citas;
    return this.citas.filter((cita) => cita.estado === this.estadoSeleccionado);
  }

  
}
