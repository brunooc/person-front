export interface Pessoa {
  id: number;
  nome: string;
  dataNascimento: string;
  endereco: string;
  email: string;
  ativo: boolean;
  dataCriacao?: string;
}

export interface PessoaRequest {
  nome: string;
  dataNascimento: string;
  endereco: string;
  email: string;
  ativo: boolean;
}
