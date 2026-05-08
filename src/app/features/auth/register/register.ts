import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['../auth.css']
})
export class Register {
  authService = inject(AuthService);
  router = inject(Router);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  onSubmit() {
    if(this.password !== this.confirmPassword) return alert('Las contraseñas no coinciden');
    this.authService.register({ email: this.email, password: this.password, full_name: this.name }).subscribe({
      next: () => { alert('Registrado. Inicia sesión ahora.'); this.router.navigate(['/login']); },
      error: (e) => alert('Error en el registro')
    });
  }
}