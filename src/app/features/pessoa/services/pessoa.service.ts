import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { Pessoa, PessoaRequest } from '../models/pessoa.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PessoaService {
  private readonly apiUrl = `${environment.apiUrl}/pessoas`;

  readonly loading = signal(false);
  readonly pessoas = signal<Pessoa[]>([]);

  constructor(private http: HttpClient) {}

  buscarPorNome(nome: string): Observable<Pessoa[]> {
    this.loading.set(true);
    const params = new HttpParams().set('nome', nome);
    return this.http.get<Pessoa[]>(this.apiUrl, { params }).pipe(
      tap(data => this.pessoas.set(data)),
      finalize(() => this.loading.set(false))
    );
  }

  buscarPorId(id: number): Observable<Pessoa> {
    return this.http.get<Pessoa>(`${this.apiUrl}/${id}`);
  }

  criar(pessoa: PessoaRequest): Observable<Pessoa> {
    return this.http.post<Pessoa>(this.apiUrl, pessoa);
  }

  atualizar(id: number, pessoa: PessoaRequest): Observable<Pessoa> {
    return this.http.put<Pessoa>(`${this.apiUrl}/${id}`, pessoa);
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
