import { Component, inject , OnInit} from '@angular/core';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router } from '@angular/router';
import { ActualizarPerfilPayload, UsuarioPerfil } from '../../modelos/usuario.model';
import { InformacionClienteComponent } from "../../componentes/informacion-cliente/informacion-cliente.component";
import { HistorialDeCitasComponent } from '../../componentes/historial-de-citas/historial-de-citas.component';
import { ApiService } from '../../servicios/api/api.service';
import { ActualizarCitaPayload, Cita, CrearCitaPayload } from '../../modelos/cita.model';
import { CitasPendientesComponent } from '../../componentes/citas-pendientes/citas-pendientes.component';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';
import { Profesional, Servicio } from '../../modelos/servicio.model';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [InformacionClienteComponent, HistorialDeCitasComponent, CitasPendientesComponent, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit{

  //Inyectamos dependencias
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly citasServices = inject(ApiService);
  private readonly formBuilder = inject(FormBuilder);

  //Perfil cargado desde backend al entrar en el dashboard
  usuario: UsuarioPerfil | null = null;

  //Variables
  citas: Cita[] = [];
  servicio: Servicio[] = [];
  profesionales: Profesional[] = [];

  //Variables de edición de perfil
  exitoEdicionPerfil = '';
  guardandoPerfil = false;
  mostrarFormularioEdicion = false;
  errorEdicionPerfil ='';

  //Variables de nueva cita
  guardandoNuevaCita = false;
  errorNuevaCita =  '';
  exitoNuevaCita =  '';
  fechaMinimaHoy = this.obtenerFechaHoyIso();
  profesionalSeleccionadoNombre = '';

  //Variables de eliminar cuenta
  mostrarModalEliminarCuenta = false;
  mostrarModalConfirmarTexto = false;
  textoEliminarCuenta = '';
  errorEliminarCuenta = '';
  eliminandoCuenta = false;

  //Editar/cancelar citas pendientes
  mostrarModalEditaraCita = false;
  guardandoEdicionCita = false;
  errorEditarCita = '';
  exitoEditarCita = '';
  citaSeleccionada: Cita | null = null;

  //Variables para modal de confirmación de cancelación de cita
  mostrarModalConfirmarCancelaCita = false;
  citaAConfirmarCancelacion: Cita | null = null;
  cancelandoCita = false;
  errorCancelarCita = '';

  //Mensajes de error
  errorPerfil = '';
  errorHistorial = '';
  
  //Formulario reactivo para perfil de usuario
  perfilForm = this.formBuilder.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required]],
    fecha_nacimiento: [''],
    patologia: ['']
  })

  //Formulario para crear cita
  nuevaCitaForm = this.formBuilder.group({
    fecha: ['', [Validators.required]],
    hora: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)]],
    nota: [''],
    servicio_id: [null as number | null, [Validators.required]],
    profesional_id: [null as number | null, [Validators.required]]
  });
  
  //Formulario para editar citas
  editarCitaForm = this.formBuilder.group({
    servicio_id: [null as number | null, [Validators.required]],
    fecha: ['', [Validators.required]],
    hora: ['', [Validators.required, Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)]],
    nota: ['']
  });

  
  ngOnInit(): void {
    this.cargarPerfil();
    this.cargarCitas();
    this.cargarCatalogos();
  }

  // Cargamos el perfil del usuario
  private cargarPerfil(): void{
    this.authService.getPerfil().subscribe({
      next: (res) => {
        this.usuario = res;
      },
      error: (err) => {
        this.errorPerfil = err?.error?.message || 'No se pudo cargar perfil';
      }
    });
  }

  // Cargamos el historial completo de citas del usuario
  private cargarCitas(): void{
    this.citasServices.getMitCitas().subscribe({
      next: (res) => {
        this.citas = res;
      },
      error: (err) => {
        this.errorHistorial = err?.error?.message || 'No se pudo cargar el historial';
      }
    });
  }

  //Abre el formulario y precarga los datos actuales del usuario
  onEditarPerfil(): void {
    if(!this.usuario) return;

    this.exitoEdicionPerfil = '';
    this.errorEdicionPerfil = '';

    this.perfilForm.patchValue({
      nombre: this.usuario.nombre ?? '',
      apellidos: this.usuario.apellidos ?? '',
      email: this.usuario.email ?? '',
      telefono: this.usuario.telefono ?? '',
      fecha_nacimiento: this.usuario.fecha_nacimiento ?? '',
      patologia: this.usuario.patologia ?? ''
    });

    this.mostrarFormularioEdicion = true;
  }

  //Cierra el formulario sin guardar cambios
  onCancelarEdicion(): void{
    this.mostrarFormularioEdicion = false;
    this.exitoEdicionPerfil = '';
    this.errorEdicionPerfil = '';
    this.perfilForm.reset();
  }

  //Envía los cambios al backend y actualiza los datos
  onGuardarPerfil(): void {
    this.exitoEdicionPerfil = '';
    this.errorEdicionPerfil = '';

    if(this.perfilForm.invalid){
      this.perfilForm.markAllAsTouched();
      this.errorEdicionPerfil = 'Revisa los campos del formulario.';
      return;
    }

    const values = this.perfilForm.getRawValue();

    const payload: ActualizarPerfilPayload = {
      nombre: values.nombre?.trim() || '',
      apellidos: values.apellidos?.trim() || '',
      email: values.email?.trim() || '',
      telefono: values.telefono?.trim() || '',
      fecha_nacimiento: values.fecha_nacimiento ? values.fecha_nacimiento : null,
      patologia: values.patologia?.trim() ? values.patologia.trim() : null
  };

  this.guardandoPerfil = true;

  this.authService.actualizarPerfil(payload).subscribe({
    next: (usuarioActualizado) => {
        this.usuario = usuarioActualizado;
        this.guardandoPerfil = false;
        this.mostrarFormularioEdicion = false;
        this.exitoEdicionPerfil = 'Perfil actualizado correctamente.';
      },
      error: (err) => {
        this.guardandoPerfil = false;
        this.errorEdicionPerfil = err?.error?.message || 'No se pudo actualizar el perfil';
      }
    });
  }

  //Carga catálogos para el formulario de nueva cita
  private cargarCatalogos(): void{
    this.citasServices.getServicios().subscribe({
      next:(res) => (this.servicio = res),
      error: () => (this.errorNuevaCita = 'No se pudieron cargar los servicios')
    });

    this.citasServices.getProfesiones().subscribe({
      next: (res) => {
        this.profesionales = res;
        this.actualizarProfesionalSeleccionado();
      },
      error: () => (this.errorNuevaCita = 'No se pudieron cargar los profesionales')
    });
  }

    //Resetea formulario de nueva cita
    resetNuevaCitaForm(): void{
      this.profesionalSeleccionadoNombre = '';
      this.nuevaCitaForm.reset({
        fecha: '',
        hora: '',
        nota: '',
        servicio_id: null,
        profesional_id: null
      });
    }

    //Cuando se cambia el servicio, se autoseleccionada el profesional asignado a ese servicio
    onServicioCambia(): void{
      const servicioId = this.nuevaCitaForm.value.servicio_id;
      const servicio = this.servicio.find((s) => s.servicio_id === Number(servicioId));

      if(servicio){
        this.nuevaCitaForm.patchValue({profesional_id: servicio.profesional_id});
      }else{
        this.nuevaCitaForm.patchValue({profesional_id: null});
      }

      this.actualizarProfesionalSeleccionado();
    }

    private actualizarProfesionalSeleccionado(): void {
      const profesionalId = this.nuevaCitaForm.value.profesional_id;
      const profesional = this.profesionales.find((p) => p.profesional_id === Number(profesionalId));

      if (!profesional) {
        this.profesionalSeleccionadoNombre = '';
        return;
      }

      const apellido = profesional.apellido || profesional.apellidos || '';
      this.profesionalSeleccionadoNombre = `${profesional.nombre} ${apellido}`.trim();
    }

    getServicioSeleccionado(): Servicio | undefined {
      const servicioId = this.nuevaCitaForm.value.servicio_id;
      return this.servicio.find((s) => s.servicio_id === Number(servicioId));
    }

    formatearPrecio(precio: number | null | undefined): string {
      if (precio === null || precio === undefined || Number.isNaN(Number(precio))) {
        return '';
      }

      return `${precio} €`;
    }

    //Envía la nueva cita al backend
    guardarNuevaCita(): void{
      this.errorNuevaCita = '';
      this.exitoNuevaCita = '';

      if(this.nuevaCitaForm.invalid){
        this.nuevaCitaForm.markAllAsTouched();
        this.errorNuevaCita = 'Revisa los campos de la nueva cita';
        return;
      }

      const v = this.nuevaCitaForm.getRawValue();

      const payload: CrearCitaPayload = {
        fecha: String(v.fecha),
        hora: String(v.hora),
        nota: v.nota?.trim() ? v.nota.trim() : null,
        servicio_id: Number(v.servicio_id),
        profesional_id: Number(v.profesional_id)
      };

      this.guardandoNuevaCita = true;

      this.citasServices.crearCita(payload).subscribe({
        next: () => {
          this.guardandoNuevaCita = false;
          this.exitoNuevaCita = 'Cita creada correctamente.';
          this.resetNuevaCitaForm();
          this.cargarCitas();
        },
        error: (err) => {
          this.guardandoNuevaCita = false;
          this.errorNuevaCita = err?.error?.message || 'No se pudo crear la cita';
        }
      });
    }
    
    //Edición de la cita en estado pendiente
    abrirModalEditarCita(cita: Cita): void{
      if( this.normalizarEstado(cita.estado) !== 'pendiente') return;

      this.citaSeleccionada = cita;
      this.errorEditarCita = '';

      this.editarCitaForm.patchValue({
        servicio_id: Number(cita.servicio_id),
        fecha: String(cita.fecha),
        hora: this.normalizarHora(cita.hora),
        nota: cita.nota ?? ''
      });

      this.mostrarModalEditaraCita = true;
    }

    cerrarModalEditarCita(): void{
      this.mostrarModalEditaraCita = false;
      this.guardandoEdicionCita = false;
      this.errorEditarCita = '';
      this.citaSeleccionada = null;
      this.editarCitaForm.reset({
        servicio_id: null,
        fecha: '',
        hora: ''
      });
    }

    guardarEdicionCitaPendiente(): void{
      this.errorEditarCita = '';
      this.exitoEditarCita = '';

      if(!this.citaSeleccionada){
        this.errorEditarCita = 'No hay cita seleccionada para editar.'
        return;
      }

      if(this.editarCitaForm.invalid){
        this.editarCitaForm.markAllAsTouched();
        this.errorEditarCita = 'Revisa los campos de edición de la cita.';
        return;
      }

      const values = this.editarCitaForm.getRawValue();
      const payload: ActualizarCitaPayload = {
        fecha: String(values.fecha),
        hora: String(values.hora),
        nota: values.nota?.trim() || null,
        estado: 'pendiente',
        servicio_id: Number(values.servicio_id)
      };

      this.guardandoEdicionCita = true;
      this.citasServices.actualizarCita(this.citaSeleccionada.cita_id, payload).subscribe({
        next: () => {
          this.guardandoEdicionCita = false;
          this.exitoEditarCita = 'Cita pendiente actualizada correctamente.';
          this.cerrarModalEditarCita();
          this.cargarCitas();
        },
        error: (err) => {
          this.guardandoEdicionCita = false;
          this.errorEditarCita = err?.error?.message || 'No se pudo actualizar la cita';
        } 
      });
    }

    // Abre modal de confirmación para cancelar una cita pendiente
    cancelarCitaPendiente(cita: Cita): void{
      if(this.normalizarEstado(cita.estado) !== 'pendiente') return;

      this.citaAConfirmarCancelacion = cita;
      this.errorCancelarCita = '';
      this.mostrarModalConfirmarCancelaCita = true;
    }

    // Cierra el modal de confirmación
    cerrarModalConfirmarCancelaCita(): void{
      this.mostrarModalConfirmarCancelaCita = false;
      this.cancelandoCita = false;
      this.errorCancelarCita = '';
      this.citaAConfirmarCancelacion = null;
    }

    // Confirma la cancelación y envía al backend
    confirmarCancelacionCita(): void{
      if(!this.citaAConfirmarCancelacion) return;

      this.exitoEditarCita = '';
      this.errorHistorial = '';
      this.errorCancelarCita = '';
      this.cancelandoCita = true;

      this.citasServices.cancelarCita(this.citaAConfirmarCancelacion).subscribe({
        next: () => {
          this.cancelandoCita = false;
          this.exitoEditarCita = 'Cita cancelada correctamente.';
          this.cerrarModalConfirmarCancelaCita();
          this.cargarCitas();
        },
        error: (err) => {
          this.cancelandoCita = false;
          this.errorCancelarCita = err?.error?.message || 'No se pudo cancelar la cita';
        }
      });
    }

    private normalizarEstado(estado: string): string{
      const valor = String(estado || '').trim().toLowerCase();
      if(valor === 'confirmada' || valor === 'confirmado') return 'completada';
      if(valor === 'cancelado') return 'cancelada';
      return valor;
    }

    private normalizarHora(hora: string): string{
      const valor = String(hora || '').trim();
      if(!valor) return '';
      return valor.length >= 5 ? valor.slice(0 ,5) : valor;
    }


    //Obtener la fecha
    private obtenerFechaHoyIso(): string {
      const hoy = new Date();
      const anio = hoy.getFullYear();
      const mes = String(hoy.getMonth() + 1).padStart(2, '0');
      const dia = String(hoy.getDate()).padStart(2, '0');

      return `${anio}-${mes}-${dia}`;
  }
  


  //Muestra error por campo en el HTML
  campoInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && (control.touched  || control.dirty);
  }

  //Métodos para borrar la cuenta de usuario
  abrirEliminarCuenta(): void{
    this.errorEliminarCuenta = '';
    this.textoEliminarCuenta = '';
    this.mostrarModalEliminarCuenta = true;
  }

  cerrarEliminarCuenta(): void{
    this.mostrarModalEliminarCuenta = false;
    this.mostrarModalConfirmarTexto = false;
    this.textoEliminarCuenta = '';
    this.errorEliminarCuenta = '';
  }

  confirmarPrimerPasoEliminar(): void{
    this.mostrarModalEliminarCuenta = false;
    this.mostrarModalConfirmarTexto = true;
    this.textoEliminarCuenta = '';
    this.errorEliminarCuenta = '';
  }

  eliminarCuentaFinal(): void{
    if(this.textoEliminarCuenta.trim() !== 'ELIMINAR'){
      this.errorEliminarCuenta = 'Debes escribir ELIMINAR para continuar.';
      return;
    }
    this.eliminandoCuenta = true;

    this.authService.borrarCuenta().subscribe({
      next: () => {
        this.eliminandoCuenta = false;
        this.cerrarEliminarCuenta();
        this.authService.logout();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.eliminandoCuenta = false;
        this.errorEliminarCuenta = err?.error?.message || 'No se pudo eliminar la cuenta';
      }
    });
  }



  //Logout
  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }



}
