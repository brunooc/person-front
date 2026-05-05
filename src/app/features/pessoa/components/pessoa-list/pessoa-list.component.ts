import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService, MessageService } from 'primeng/api';
import { LucideAngularModule, Plus, Search, Pencil, Trash2, UserX } from 'lucide-angular';

import { PessoaService } from '../../services/pessoa.service';
import { Pessoa } from '../../models/pessoa.model';

@Component({
  selector: 'app-pessoa-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    SkeletonModule,
    ConfirmDialogModule,
    TooltipModule,
    LucideAngularModule,
    DatePipe,
  ],
  templateUrl: './pessoa-list.component.html',
  styleUrl: './pessoa-list.component.scss'
})
export class PessoaListComponent implements OnInit {
  readonly icons = { Plus, Search, Pencil, Trash2, UserX };

  readonly searchTerm = signal('');
  readonly loading = signal(true);
  readonly pessoas = signal<Pessoa[]>([]);
  readonly skeletonRows = Array(5);

  readonly totalRecords = computed(() => this.pessoas().length);
  readonly isEmpty = computed(() => !this.loading() && this.pessoas().length === 0);

  private readonly searchSubject = new Subject<string>();

  constructor(
    private pessoaService: PessoaService,
    private router: Router,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) {}

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(term => {
        this.loading.set(true);
        return this.pessoaService.buscarPorNome(term);
      })
    ).subscribe({
      next: data => {
        this.pessoas.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });

    this.loadPessoas();
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.searchSubject.next(term);
  }

  loadPessoas(): void {
    this.searchSubject.next(this.searchTerm());
  }

  novaPessoa(): void {
    this.router.navigate(['/pessoas/novo']);
  }

  editarPessoa(id: number): void {
    this.router.navigate(['/pessoas/editar', id]);
  }

  confirmarExclusao(pessoa: Pessoa): void {
    this.confirmationService.confirm({
      message: `Tem certeza que deseja excluir <b>${pessoa.nome}</b>?`,
      header: 'Confirmar Exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim, excluir',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.pessoaService.deletar(pessoa.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: `${pessoa.nome} foi excluído(a) com sucesso!`,
              life: 3000
            });
            this.loadPessoas();
          }
        });
      }
    });
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
  }
}
