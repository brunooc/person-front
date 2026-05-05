import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const messageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'Ocorreu um erro inesperado.';

      if (error.status === 0) {
        message = 'Não foi possível conectar ao servidor. Verifique se o backend está em execução.';
      } else if (error.status === 404) {
        message = 'Recurso não encontrado.';
      } else if (error.status === 400) {
        message = error.error?.message || 'Dados inválidos. Verifique os campos do formulário.';
      } else if (error.status === 409) {
        message = error.error?.message || 'Conflito ao processar a requisição.';
      } else if (error.status >= 500) {
        message = 'Erro interno do servidor. Tente novamente mais tarde.';
      }

      messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: message,
        life: 5000
      });

      return throwError(() => error);
    })
  );
};
