import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Cita } from '../../modelos/cita.model';
import { Servicio } from '../../modelos/servicio.model';

@Component({
  selector: 'app-citas-pendientes',
  standalone: true,
  imports: [],
  templateUrl: './citas-pendientes.component.html',
  styleUrl: './citas-pendientes.component.scss'
})
export class CitasPendientesComponent implements OnInit, OnChanges {

  // Recibe desde dashboard solo las citas en estado pendiente.
  @Input() citas: Cita[] = [];
  @Input() servicios: Servicio[] = [];

  // Caché de citas pendientes próximas para no recalcular en cada ciclo de render
  citasPendientesSemana: Cita[] = [];

  //Obtiene citas pendientes dentro de los próximos 7 días
  //Calculamos el día de hoy actual
  private calcularCitasPendientesEnUnaSemana(): Cita[] {
    const hoy = new Date();
    hoy.setHours(0,0,0,0);

    //Al día de hoy le sumamos 7 para calcular una semana
    const hace7Dias = new Date(hoy);
    hace7Dias.setDate(hace7Dias.getDate() + 7);

    //Filtramos las citas en las que todavía están pendientes y creamos una condición
    //para las que se encuentren en un rango de fecha entre hoy y hasta una semana
    const citasFiltradas = this.citas.filter((cita) => {
      if(cita.estado !== 'pendiente') return false;

      const fechaCita = new Date(cita.fecha);
      fechaCita.setHours(0, 0, 0, 0);

      return fechaCita >= hoy && fechaCita <= hace7Dias;
    });

    return citasFiltradas.sort((a, b) => {
      const fechaA = new Date(a.fecha);
      const fechaB = new Date(b.fecha);
      return fechaA.getTime() - fechaB.getTime();
    });
  }

  //Calculamos los días restantes hasta la fecha de las citas próximas
  getDiasRestantes(fechaCita: string): number {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fecha = new Date(fechaCita);
    fecha.setHours(0, 0, 0, 0);

    const diferencia = fecha.getTime() - hoy.getTime();

    const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24));

    return dias;
  }

  getNombreServicio(servicioId: number): string {
    const servicio = this.servicios.find((s) => s.servicio_id === Number(servicioId));
    return servicio ? servicio.nombre_servicio : `Servicio #${servicioId}`;
  }

  formatearFecha(fechaIso: string): string {
    const fecha = new Date(fechaIso);
    if (Number.isNaN(fecha.getTime())) return fechaIso;
    return fecha.toLocaleDateString('es-ES');
  }

  ngOnInit(): void {
    this.citasPendientesSemana = this.calcularCitasPendientesEnUnaSemana();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['citas'] || changes['servicios']) {
      this.citasPendientesSemana = this.calcularCitasPendientesEnUnaSemana();
    }
  }
}
