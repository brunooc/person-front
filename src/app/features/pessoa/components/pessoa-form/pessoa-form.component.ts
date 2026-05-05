import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CalendarModule } from 'primeng/calendar';
import { InputSwitchModule } from 'primeng/inputswitch';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';
import { LucideAngularModule, ArrowLeft, Save, Loader2 } from 'lucide-angular';

import { PessoaService } from '../../services/pessoa.service';
import { PessoaRequest } from '../../models/pessoa.model';

@Component({
  selector: 'app-pessoa-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    CalendarModule,
    InputSwitchModule,
    SkeletonModule,
    LucideAngularModule,
  ],
  templateUrl: './pessoa-form.component.html',
  styleUrl: './pessoa-form.component.scss'
})
export class PessoaFormComponent implements OnInit {
  readonly icons = { ArrowLeft, Save, Loader2 };

  form!: FormGroup;
  readonly isEditing = signal(false);
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly maxDate = new Date();

  private pessoaId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private pessoaService: PessoaService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    this.initForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.pessoaId = Number(id);
      this.isEditing.set(true);
      this.loadPessoa(this.pessoaId);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(3)]],
      dataNascimento: [null, [Validators.required]],
      endereco: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      ativo: [true],
    });
  }

  private loadPessoa(id: number): void {
    this.loading.set(true);
    this.pessoaService.buscarPorId(id).subscribe({
      next: (pessoa) => {
        const dataNasc = pessoa.dataNascimento
          ? new Date(pessoa.dataNascimento + 'T00:00:00')
          : null;

        this.form.patchValue({
          nome: pessoa.nome,
          dataNascimento: dataNasc,
          endereco: pessoa.endereco,
          email: pessoa.email,
          ativo: pessoa.ativo,
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.router.navigate(['/pessoas']);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    const formValue = this.form.value;
    const dataNascimento = this.formatDateToISO(formValue.dataNascimento);

    const payload: PessoaRequest = {
      nome: formValue.nome.trim(),
      dataNascimento,
      endereco: formValue.endereco.trim(),
      email: formValue.email.trim(),
      ativo: formValue.ativo ?? true,
    };

    const action$ = this.isEditing()
      ? this.pessoaService.atualizar(this.pessoaId!, payload)
      : this.pessoaService.criar(payload);

    action$.subscribe({
      next: () => {
        const msg = this.isEditing()
          ? 'Pessoa atualizada com sucesso!'
          : 'Pessoa cadastrada com sucesso!';

        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: msg,
          life: 3000
        });

        this.router.navigate(['/pessoas']);
      },
      error: () => {
        this.submitting.set(false);
      }
    });
  }

  private formatDateToISO(date: Date | string): string {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  voltar(): void {
    this.router.navigate(['/pessoas']);
  }

  hasError(field: string): boolean {
    const control = this.form.get(field);
    return !!(control && control.invalid && control.touched);
  }

  getError(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return 'Campo obrigatório';
    if (control.errors['minlength']) {
      const min = control.errors['minlength'].requiredLength;
      return `Mínimo de ${min} caracteres`;
    }
    if (control.errors['email']) return 'E-mail inválido';

    return 'Campo inválido';
  }
}
