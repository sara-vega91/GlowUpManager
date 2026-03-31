import { Component, OnChanges, Input, Output, SimpleChanges, EventEmitter } from '@angular/core';
import { Calendario } from '../../modelos/calendario.model';


@Component({
  selector: 'app-calendario',
  standalone: true,
  imports: [],
  templateUrl: './calendario.component.html',
  styleUrl: './calendario.component.scss'
})
export class CalendarioComponent implements OnChanges {

  @Input() fechaSeleccionada: string | null = null;

  @Output() fechaSeleccionadaCambio = new EventEmitter<string>();

  //Estado del calendario
  anioActual = 0;
  mesActual = 0;
  etiquetaMes = '';

  //Días que aparecen en la cuadrícula del calendario
  diasCalendario: Calendario[] = [];

  //Cabecera de la semana
  cabeceraSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  constructor(){
    const hoy = new Date;
    this.anioActual = hoy.getFullYear();
    this.mesActual = hoy.getMonth();
    this.construirCalendario();
  }

  ngOnChanges(changes: SimpleChanges): void {
    //Si el padre cambio la fecha, pintamos para reflejar la nueva fecha seleccionada
    if(changes['fechaSeleccionada']){
      this.construirCalendario();
    }
  }

  // NAVEGACIÓN POR MESES
  irMesAnterior(): void{
    if(this.mesActual === 0){
      this.mesActual = 11;
      this.anioActual --;
    }else {
      this.mesActual--;
    }
    this.construirCalendario();
  }

   irMesSiguiente(): void {
    if (this.mesActual === 11) {
      this.mesActual = 0;
      this.anioActual++;
    } else {
      this.mesActual++;
    }
    this.construirCalendario();
  }

  // SELECCIÓN DE FECHAS
  seleccionarDia(dia: Calendario): void{
    //Evitamos seleccionar días fuera del mes actual o en el pasado
    if(!this.esDiaDelMesActual(dia) || this.esDiaPasado(dia)) return;
    
    const fechaIso = this.formatearAISO(dia.fecha);
    this.fechaSeleccionadaCambio.emit(fechaIso);
  }

  esDiaDelMesActual(dia: Calendario): boolean{
    return (
      dia.fecha.getFullYear() === this.anioActual &&
      dia.fecha.getMonth() === this.mesActual
    );
  }

  esDiaHoy(dia: Calendario): boolean{
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    return dia.fecha.getTime() === hoy.getTime();
  }

  esDiaPasado(dia: Calendario): boolean {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fecha = new Date(dia.fecha);
    fecha.setHours(0, 0, 0, 0);

    return fecha.getTime() < hoy.getTime();
  }

  esDiaSeleccionado(dia: Calendario): boolean{
    if(!this.fechaSeleccionada) return false;
    return this.formatearAISO(dia.fecha) === this.fechaSeleccionada;
  }

  // CONSTRUCCIÓN DEL CALENDARIO
  private construirCalendario(): void{
    const primerDiaMes = new Date(this.anioActual, this.mesActual, 1);
    const ultimoDiaMes = new Date(this.anioActual, this.mesActual + 1, 0);
    const cantidadDiasMes = ultimoDiaMes.getDate();
    

    this.etiquetaMes = primerDiaMes.toLocaleDateString('es-Es', {
      month: 'long', year:'numeric'
    });

    const inicioSemana = this.convertirSemanaLunesDomingo(primerDiaMes.getDay());
    const dias: Calendario[] = [];
    
    //Días del mes anterior para alinear la primera semana
    for(let i = inicioSemana -1; i >= 1; i++){
      const fecha = new Date(this.anioActual, this.mesActual, 1 - i);
      dias.push({fecha, etiqueta: fecha.getDate() });
    }

    //Días del mes actual
    for( let numeroDia = 1; numeroDia <= cantidadDiasMes; numeroDia++){
      const fecha = new Date(this.anioActual, this.mesActual, numeroDia);
      dias.push({fecha, etiqueta: numeroDia});
    }

    //Días del mes siguiente para completar las filas de 7 columnas
    const totalCeldas = Math.ceil(dias.length / 7) * 7;
    let diaMesSiguiente = 1;
    while(dias.length < totalCeldas){
      const fecha = new Date(this.anioActual, this.mesActual +1, diaMesSiguiente++)
      dias.push({fecha, etiqueta: fecha.getDate() });
    }

    this.diasCalendario = dias;
  }

  private convertirSemanaLunesDomingo(diaJs: number): number{
    //JS: domingo = 0 --> Convertimos lunes = 1...domingo = 7
    return diaJs === 0 ? 7 : diaJs;
  }

  private formatearAISO(fecha: Date): string{
    const anio = fecha.getFullYear();
    const mes =  String(fecha.getMonth() +1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  //Función para mostrar en UI en otro formato - dd-mm-yy
  get fechaSeleccionadaVisual(): string {
  if (!this.fechaSeleccionada) return '';

  const [anio, mes, dia] = this.fechaSeleccionada.split('-');
  if (!anio || !mes || !dia) return this.fechaSeleccionada;

  return `${dia}-${mes}-${anio.slice(-2)}`; // dd-mm-yy
  }
}
