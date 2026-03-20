import { Routes } from '@angular/router';
import { LoginComponent } from '../pages/login/login.component';
import { RegistroComponent } from '../pages/registro/registro.component';
import { DashboardComponent } from '../pages/dashboard/dashboard.component';
import { authGuard } from '../guards/auth.guard';

export const routes: Routes = [
    {path: 'login', component: LoginComponent},
    {path: 'register', component: RegistroComponent},
    {path: 'dashboard', component: DashboardComponent, canActivate: [authGuard]},
    {path: '', redirectTo: 'login', pathMatch: 'full'}
];
