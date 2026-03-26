import { Component, inject , OnInit} from '@angular/core';
import { AuthService } from '../../servicios/auth/auth.service';
import { Router } from '@angular/router';
import { UsuarioPerfil } from '../../modelos/usuario.model';
import { InformacionClienteComponent } from "../../componentes/informacion-cliente/informacion-cliente.component";
import { HistorialDeCitasComponent } from '../../componentes/historial-de-citas/historial-de-citas.component';
import { ApiService } from '../../servicios/api/api.service';
import { Cita } from '../../modelos/cita.model';
import { CitasPendientesComponent } from '../../componentes/citas-pendientes/citas-pendientes.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [InformacionClienteComponent, HistorialDeCitasComponent, CitasPendientesComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit{

  //Inyectamos dependencias
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly citasServices = inject(ApiService);

  //Perfil cargado desde backend al entrar en el dashboard
  usuario: UsuarioPerfil | null = null;

  //Historial de citas del usuario
  citas: Cita[] = [];

  //Mensajes de error
  errorPerfil = '';
  errorHistorial = '';
  


  ngOnInit(): void {
    //Pedimos perfil real del usuario autenticado
    this.authService.getPerfil().subscribe({
      next: (res) => {
        this.usuario = res;
      },
      error: (err) => {
        this.errorPerfil = err?.error?.message || 'No se pudo cargar el perfil';
      }
    });

    //Hacemos un get del historial de citas 
    this.citasServices.getMitCitas().subscribe({
      next: (res) => {
        this.citas = res
      },
      error: (err) => {
        this.errorHistorial = err?.error?.message || 'No se pudo cargar el historial de citas';
      }
    });
  }

  //EDICIÓN DE CLIENTE ----
  onEditarPerfil(): void{
    console.log('Abrir modal para editar el perfil');
  }

  //Logout
  onLogout(): void{
    this.authService.logout();
    this.router.navigate(['/login']);
  }

}
