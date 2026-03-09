import axios from 'axios'
import type {
  ClienteDto,
  CriarClienteDto,
  AtualizarClienteDto,
  PedidoDto,
  CriarPedidoDto,
} from '@/types/loja'

const http = axios.create({ baseURL: import.meta.env.VITE_LOJA_API_URL })

export const clienteApi = {
  listar: () => http.get<ClienteDto[]>('/api/cliente').then(r => r.data),
  buscar: (id: string) => http.get<ClienteDto>(`/api/cliente/${id}`).then(r => r.data),
  criar: (dto: CriarClienteDto) => http.post<ClienteDto>('/api/cliente', dto).then(r => r.data),
  atualizar: (id: string, dto: AtualizarClienteDto) =>
    http.put<ClienteDto>(`/api/cliente/${id}`, dto).then(r => r.data),
  remover: (id: string) => http.delete(`/api/cliente/${id}`),
}

export const pedidoApi = {
  listar: () => http.get<PedidoDto[]>('/api/pedido').then(r => r.data),
  buscar: (id: string) => http.get<PedidoDto>(`/api/pedido/${id}`).then(r => r.data),
  listarPorCliente: (clienteId: string) =>
    http.get<PedidoDto[]>(`/api/pedido/cliente/${clienteId}`).then(r => r.data),
  criar: (dto: CriarPedidoDto) => http.post<PedidoDto>('/api/pedido', dto).then(r => r.data),
  avancarStatus: (id: string) => http.patch(`/api/pedido/${id}/avancar`),
  cancelar: (id: string) => http.patch(`/api/pedido/${id}/cancelar`),
}
