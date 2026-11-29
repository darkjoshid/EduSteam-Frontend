import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UsuarioResponse } from '../../../core/models/usuario.model';
import { UsuarioService } from '../../../core/services/usuario.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({ selector: 'app-mi-perfil', standalone: true, imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule], templateUrl: './mi-perfil.html' })
export class MiPerfil implements OnInit {
  private fb = inject(FormBuilder); private service = inject(UsuarioService); private notify = inject(NotificationService); private auth = inject(AuthService);
  perfil = signal<UsuarioResponse | null>(null); cargando = signal(true); guardando = signal(false); editar = signal(false);
  formulario = this.fb.nonNullable.group({ nombreUsuario: ['', [Validators.required, Validators.maxLength(50)]], nombre: ['', [Validators.required, Validators.maxLength(80)]], apellido: ['', [Validators.required, Validators.maxLength(80)]], correoElectronico: ['', [Validators.required, Validators.email, Validators.maxLength(120)]], contrasenia: ['', [Validators.minLength(8), Validators.maxLength(60)]] });
  ngOnInit(): void { this.cargar(); }
  cargar(): void { this.service.miPerfil().subscribe({ next: p => { this.perfil.set(p); this.formulario.patchValue({nombreUsuario:p.nombreUsuario,nombre:p.nombre,apellido:p.apellido,correoElectronico:p.correoElectronico,contrasenia:''}); this.cargando.set(false); }, error: () => this.cargando.set(false) }); }
  guardar(): void { const p=this.perfil(); if(!p || this.formulario.invalid)return; this.guardando.set(true); const v=this.formulario.getRawValue(); this.service.actualizarMiPerfil({idRol:p.idRol,nombreUsuario:v.nombreUsuario,nombre:v.nombre,apellido:v.apellido,correoElectronico:v.correoElectronico,contrasenia:v.contrasenia || undefined}).subscribe({next:r=>{this.perfil.set(r);this.auth.actualizarDatosLocales({nombreUsuario:r.nombreUsuario,nombreCompleto:`${r.nombre} ${r.apellido}`,correoElectronico:r.correoElectronico});this.formulario.patchValue({contrasenia:''});this.editar.set(false);this.guardando.set(false);this.notify.success('Perfil actualizado correctamente');},error:()=>this.guardando.set(false)}); }
}
