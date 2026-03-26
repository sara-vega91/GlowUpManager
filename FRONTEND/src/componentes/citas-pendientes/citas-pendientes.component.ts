import { Component, Input, OnInit } from '@angular/core';
import { Cita } from '../../modelos/cita.model';

@Component({
  selector: 'app-citas-pendientes',
  standalone: true,
  imports: [],
  templateUrl: './citas-pendientes.component.html',
  styleUrl: './citas-pendientes.component.scss'
})
export class CitasPendientesComponent implements OnInit {

  // Recibe desde dashboard solo las citas en estado pendiente.
  @Input() citas: Cita[] = [];

  //Obtiene citas pendientes dentro de los próximos 7 días
  //Calculamos el día de hoy actual
  citasPendientesEnUnaSemana(): Cita[] {
    const hoy = new Date();
    hoy.setHours(0,0,0,0);

    //Al día de hoy le sumamos 7 para calcular una semana
    const hace7Dias = new Date(hoy);
    hace7Dias.setDate(hace7Dias.getDate() + 7);

    //Filtramos las citas en las que todavía están pendientes y creamos una condición
    //para las que se encuentren en un rango de fecha entre hoy y hasta una semana
    return this.citas.filter((cita) => {
      if(cita.estado !== 'pendiente') return false;

      const fechaCita = new Date(cita.fecha);
      fechaCita.setHours(0, 0, 0, 0);

      return fechaCita >= hoy && fechaCita <= hace7Dias;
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

  ngOnInit(): void {
  }
}
