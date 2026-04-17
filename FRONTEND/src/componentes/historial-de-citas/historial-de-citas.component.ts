import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { Cita } from '../../modelos/cita.model';
import { EstadoFiltro, FiltroComponent} from '../filtro/filtro.component';
import { PaginacionComponent } from "../paginacion/paginacion.component";
import { Profesional, Servicio } from '../../modelos/servicio.model';
import { NgClass } from '@angular/common';


@Component({
  selector: 'app-historial-de-citas',
  standalone: true,
  imports: [FiltroComponent, PaginacionComponent, NgClass],
  templateUrl: './historial-de-citas.component.html',
  styleUrl: './historial-de-citas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HistorialDeCitasComponent implements OnChanges {

  //Historial recibido desde dashboard
  @Input() citas: Cita[] = [];
  @Input() servicios: Servicio[] = [];
  @Input() profesionales: Profesional[] = [];

  //Eventos que se emiten del componente hijo al padre
  @Output() editarPendiente = new EventEmitter<Cita>();
  @Output() cancelarPendiente = new EventEmitter<Cita>();

  //Estado actual del filtro
  estadoSeleccionado: EstadoFiltro = 'todas';

  //Configuración de paginación
  private readonly limitePagina = 5;
  paginaActual= 1;

  citasFiltradas: Cita[] = [];
  citasPaginadas: Cita[] = [];
  totalPaginas = 1;

  private normalizarEstado(valor: string): EstadoFiltro | 'desconocido' {
    const estado = String(valor || '').trim().toLowerCase();
    if (estado === 'confirmada' || estado === 'confirmado') return 'completada';
    if (estado === 'cancelado') return 'cancelada';
    if (estado === 'pendiente' || estado === 'completada' || estado === 'cancelada') return estado;
    return 'desconocido';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['citas']) {
      this.paginaActual = 1;
    }

    if (changes['citas'] || changes['servicios'] || changes['profesionales']) {
      this.actualizarVista();
    }
  }

  //Recibe el cambio desde el componente de filtro
  onEstadoCambiado(estado: EstadoFiltro): void {
    this.estadoSeleccionado = estado;

    //Al cambiar filtro, volvemos a la primera página
    this.paginaActual = 1;
    this.actualizarVista();
  }

  //Recibe cambio desde componente de paginación
  onPaginaCambiada(nuevaPagina: number): void {
    this.paginaActual = nuevaPagina;
    this.actualizarVista();
  }

  private actualizarVista(): void {
    const citasOrdenadas = [...this.citas].sort((a, b) => {
      const fechaA = new Date(`${a.fecha}T${this.formatearHora(a.hora)}`);
      const fechaB = new Date(`${b.fecha}T${this.formatearHora(b.hora)}`);
      return fechaB.getTime() - fechaA.getTime();
    });

    this.citasFiltradas =
      this.estadoSeleccionado === 'todas'
        ? citasOrdenadas
        : citasOrdenadas.filter(
            (cita) => this.normalizarEstado(cita.estado) === this.estadoSeleccionado
          );

    const total = Math.ceil(this.citasFiltradas.length / this.limitePagina);
    this.totalPaginas = total > 0 ? total : 1;

    if (this.paginaActual > this.totalPaginas) {
      this.paginaActual = this.totalPaginas;
    }

    const inicio = (this.paginaActual - 1) * this.limitePagina;
    const fin = inicio + this.limitePagina;
    this.citasPaginadas = this.citasFiltradas.slice(inicio, fin);
  }

  //Extraer el nombre del servicio
  getNombreServicio(servicioId: number): string {
    const s = this.servicios.find((x) => x.servicio_id === Number(servicioId));
    return s ? s.nombre_servicio : `Servicio #${servicioId}`;
  }

  getDuracionServicio(servicioId: number): string {
    const s = this.servicios.find((x) => x.servicio_id === Number(servicioId));
    return s?.duracion || '-';
  }

  getPrecioServicio(servicioId: number, precioCita?: number | null): string {
    const s = this.servicios.find((x) => x.servicio_id === Number(servicioId));
    const precio = precioCita ?? s?.precio;

    if (precio === null || precio === undefined || Number.isNaN(Number(precio))) {
      return '-';
    }

    return `${precio} €`;
  }

  //Extraer el nombre del profesional
  getNombreProfesional(profesionalId: number | null | undefined, servicioId?: number): string {
    let idProfesional = Number(profesionalId);

    if (!idProfesional && servicioId) {
      const servicio = this.servicios.find((x) => x.servicio_id === Number(servicioId));
      idProfesional = Number(servicio?.profesional_id);
    }

    const p = this.profesionales.find((x) => x.profesional_id === idProfesional);
    if (!p) return 'Profesional no disponible';
    const apellido = p.apellido  || p.apellidos || '';
    return `${p.nombre} ${apellido}`.trim();
  }

  //Extraer el estado de la cita
  getClaseEstado(estado: string): string{
    const estadoNormalizado = this.normalizarEstado(estado);
    return `estado-${estadoNormalizado}`;
  }

  getEtiquetaEstado(estado: string): string {
    const estadoNormalizado = this.normalizarEstado(estado);
    if (estadoNormalizado === 'pendiente') return 'Pendiente';
    if (estadoNormalizado === 'completada') return 'Completada';
    if (estadoNormalizado === 'cancelada') return 'Cancelada';
    return 'Desconocido';
  }

  //Formatear fecha y hora
  formatearFecha(fechaIso: string): string{
    const fecha = new Date(fechaIso);
    if(Number.isNaN(fecha.getTime())) return fechaIso;
    return fecha.toLocaleDateString('es-ES');
  }

  formatearHora(hora: string): string{
    if(!hora) return '';
    return hora.length >= 5 ? hora.slice(0, 5) : hora;
  }

  esPendiente(estado: string): boolean{
    return this.normalizarEstado(estado) === 'pendiente';
  }

  onEditar(cita: Cita): void{
    this.editarPendiente.emit(cita);
  }

  onCancelar(cita: Cita): void{
    this.cancelarPendiente.emit(cita);
  }
}
