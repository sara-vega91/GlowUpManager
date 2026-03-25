import { Component, Input, Output, EventEmitter, output} from '@angular/core';

@Component({
  selector: 'app-paginacion',
  standalone: true,
  imports: [],
  templateUrl: './paginacion.component.html',
  styleUrl: './paginacion.component.scss'
})
export class PaginacionComponent {

  //Página actual que recibe del componente padre
  @Input() paginaActual = 1;

  //Total de páginas disponibles
  @Input() totalPaginas = 1;

  //Evento que avisa al padre cuando cambia la página
  @Output() paginaCambiada = new EventEmitter<number>();

  //Ir a la página anterior si existe
  irAPaginaAnterior(): void {
    if(this.paginaActual > 1) {
      this.paginaCambiada.emit(this.paginaActual -1);
    }
  }

  //Ir a la página anterior si existe
  irAPaginaSiguiente(): void {
    if(this.paginaActual < this.totalPaginas) {
      this.paginaCambiada.emit(this.paginaActual  + 1);
    }
  }

}
