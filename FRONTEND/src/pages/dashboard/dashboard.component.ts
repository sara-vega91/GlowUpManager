import { Component, inject , OnInit} from '@angular/core';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router } from '@angular/router';
import { ActualizarPerfilPayload, UsuarioPerfil } from '../../modelos/usuario.model';
import { InformacionClienteComponent } from "../../componentes/informacion-cliente/informacion-cliente.component";
import { HistorialDeCitasComponent } from '../../componentes/historial-de-citas/historial-de-citas.component';
import { ApiService } from '../../servicios/api/api.service';
import { Cita, CrearCitaPayload } from '../../modelos/cita.model';
import { CitasPendientesComponent } from '../../componentes/citas-pendientes/citas-pendientes.component';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Calendario } from '../../modelos/calendario.model';
import { Profesional, Servicio } from '../../modelos/servicio.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [InformacionClienteComponent, HistorialDeCitasComponent, CitasPendientesComponent, ReactiveFormsModule],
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
  exitoEdicionPerfil = '';
  guardandoPerfil = false;
  mostrarFormularioEdicion = false;

  //Mensajes de error
  errorPerfil = '';
  errorHistorial = '';
  errorEdicionPerfil ='';

  //Formulario reactivo 
  perfilForm = this.formBuilder.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    apellidos: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required]],
    fecha_nacimiento: [''],
    patologia: ['']
  })
  

  ngOnInit(): void {
    this.cargarPerfil();
    this.cargarCitas();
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

  //Muestra error por campo en el HTML
  campoInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && (control.touched  || control.dirty);
  }

  //Logout
  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}
