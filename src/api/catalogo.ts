import axios from 'axios'
import type {
  CategoriaDto,
  CriarCategoriaDto,
  AtualizarCategoriaDto,
  ProdutoDto,
  CriarProdutoDto,
  AtualizarProdutoDto,
} from '@/types/catalogo'

const http = axios.create({ baseURL: import.meta.env.VITE_CATALOGO_API_URL })

export const categoriaApi = {
  listar: () => http.get<CategoriaDto[]>('/api/categoria').then(r => r.data),
  buscar: (id: string) => http.get<CategoriaDto>(`/api/categoria/${id}`).then(r => r.data),
  pesquisar: (term: string) =>
    http.get<CategoriaDto[]>('/api/categoria/search', { params: { term } }).then(r => r.data),
  criar: (dto: CriarCategoriaDto) => http.post<CategoriaDto>('/api/categoria', dto).then(r => r.data),
  atualizar: (id: string, dto: AtualizarCategoriaDto) =>
    http.put<CategoriaDto>(`/api/categoria/${id}`, dto).then(r => r.data),
  remover: (id: string) => http.delete(`/api/categoria/${id}`),
}

export const produtoApi = {
  listar: () => http.get<ProdutoDto[]>('/api/produto').then(r => r.data),
  buscar: (id: string) => http.get<ProdutoDto>(`/api/produto/${id}`).then(r => r.data),
  pesquisar: (term: string) =>
    http.get<ProdutoDto[]>('/api/produto/search', { params: { term } }).then(r => r.data),
  listarPorCategoria: (categoriaId: string) =>
    http.get<ProdutoDto[]>(`/api/produto/category/${categoriaId}`).then(r => r.data),
  criar: (dto: CriarProdutoDto) => http.post<ProdutoDto>('/api/produto', dto).then(r => r.data),
  atualizar: (id: string, dto: AtualizarProdutoDto) =>
    http.put<ProdutoDto>(`/api/produto/${id}`, dto).then(r => r.data),
  remover: (id: string) => http.delete(`/api/produto/${id}`),
}
