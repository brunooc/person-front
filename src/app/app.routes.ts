import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'pessoas',
    pathMatch: 'full'
  },
  {
    path: 'pessoas',
    loadComponent: () =>
      import('./features/pessoa/components/pessoa-list/pessoa-list.component')
        .then(m => m.PessoaListComponent)
  },
  {
    path: 'pessoas/novo',
    loadComponent: () =>
      import('./features/pessoa/components/pessoa-form/pessoa-form.component')
        .then(m => m.PessoaFormComponent)
  },
  {
    path: 'pessoas/editar/:id',
    loadComponent: () =>
      import('./features/pessoa/components/pessoa-form/pessoa-form.component')
        .then(m => m.PessoaFormComponent)
  },
  {
    path: '**',
    redirectTo: 'pessoas'
  }
];
