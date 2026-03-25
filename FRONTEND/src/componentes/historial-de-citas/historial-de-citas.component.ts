import { Component, Input } from '@angular/core';
import { Cita } from '../../modelos/cita.model';
import { EstadoFiltro, FiltroComponent} from '../filtro/filtro.component';
import { PaginacionComponent } from "../paginacion/paginacion.component";


//Tipo de filtro


@Component({
  selector: 'app-historial-de-citas',
  standalone: true,
  imports: [FiltroComponent, PaginacionComponent],
  templateUrl: './historial-de-citas.component.html',
  styleUrl: './historial-de-citas.component.scss'
})
export class HistorialDeCitasComponent {

  //Historial recibido desde dashboard
  @Input() citas: Cita[] = [];

  //Estado actual del filtro
  estadoSeleccionado: EstadoFiltro = 'todas';

  //Configuración de paginación
  private readonly limitePagina = 5;
  paginaActual= 1;

  //Recibe el cambio desde el componente de filtro
  onEstadoCambiado(estado: EstadoFiltro): void {
    this.estadoSeleccionado = estado;

    //Al cambiar filtro, volvemos a la primera página
    this.paginaActual = 1;

  }

  //Recibe cambio desde componente de paginación
  onPaginaCambiada(nuevaPagina: number): void {
    this.paginaActual = nuevaPagina;

  }

  //Citas resultantes según el filtro
  get citasFiltradas(): Cita[]{
    if(this.estadoSeleccionado === 'todas') return this.citas;
    return this.citas.filter((cita) => cita.estado === this.estadoSeleccionado);
  }

  //Total de páginas según citas filtradas
  get totalPaginas(): number {
    const total = Math.ceil(this.citasFiltradas.length / this.limitePagina);
    return total > 0 ? total : 1;
  }

  //Subconjunto de citas que se muestran en la página actual
  get citasPaginadas(): Cita[] {
    const inicio = (this.paginaActual - 1) * this.limitePagina; 
    const fin = inicio + this.limitePagina;
    return this.citasFiltradas.slice(inicio, fin);
  } 
}
