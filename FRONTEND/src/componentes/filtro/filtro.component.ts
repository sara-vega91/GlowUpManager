import { Component, Input, EventEmitter, Output } from '@angular/core';

export type EstadoFiltro = 'todas' | 'pendiente' | 'completada' | 'cancelada';

@Component({
  selector: 'app-filtro',
  standalone: true,
  imports: [],
  templateUrl: './filtro.component.html',
  styleUrl: './filtro.component.scss'
})
export class FiltroComponent {

  //Valor por defecto
  @Input() estadoSeleccionado: EstadoFiltro = 'todas';

  //Lista de opciones configurable para reutilización futura
  @Input() opciones: EstadoFiltro[] = [ 'todas','pendiente', 'completada', 'cancelada'];

  //Evento para avisar al padre cuando cambia el filtro
  @Output() estadoDeCambio = new EventEmitter<EstadoFiltro>();

  onCambioDeEstado(valor: string): void{
    this.estadoDeCambio.emit(valor as EstadoFiltro);
  }
}
