export interface CategoriaDto {
  id: string
  nome: string
  descricao: string | null
  criadoEm: string
  atualizadoEm: string
}

export interface CriarCategoriaDto {
  nome: string
  descricao: string | null
}

export interface AtualizarCategoriaDto {
  nome: string
  descricao: string | null
}

export enum ProdutoStatus {
  Disponivel = 1,
  Reservado = 2,
  Indisponivel = 3,
}

export const ProdutoStatusLabel: Record<ProdutoStatus, string> = {
  [ProdutoStatus.Disponivel]: 'Disponível',
  [ProdutoStatus.Reservado]: 'Reservado',
  [ProdutoStatus.Indisponivel]: 'Indisponível',
}

export interface ProdutoDto {
  id: string
  nome: string
  descricao: string | null
  preco: number
  imagemUrl: string | null
  status: ProdutoStatus
  categoriaId: string
  categoriaNome: string
  criadoEm: string
  atualizadoEm: string
}

export interface CriarProdutoDto {
  id: string
  nome: string
  descricao: string | null
  preco: number
  coverImageUrl: string | null
  categoriaId: string
}

export interface AtualizarProdutoDto {
  nome: string
  descricao: string | null
  preco: number
  imagemUrl: string | null
  categoriaId: string
  coverImageUrl: string | null
}
