export interface ClienteDto {
  id: string
  nome: string
  email: string
  cpf: string
  telefone: string | null
  criadoEm: string
  atualizadoEm: string
}

export interface CriarClienteDto {
  nome: string
  email: string
  cpf: string
  telefone: string | null
}

export interface AtualizarClienteDto {
  nome: string
  email: string
  telefone: string | null
}

export enum PedidoStatus {
  Pendente = 1,
  AguardandoReserva = 2,
  Confirmado = 3,
  EmPreparacao = 4,
  Enviado = 5,
  Entregue = 6,
  Cancelado = 7,
}

export const PedidoStatusLabel: Record<PedidoStatus, string> = {
  [PedidoStatus.Pendente]: 'Pendente',
  [PedidoStatus.AguardandoReserva]: 'Aguardando Reserva',
  [PedidoStatus.Confirmado]: 'Confirmado',
  [PedidoStatus.EmPreparacao]: 'Em Preparação',
  [PedidoStatus.Enviado]: 'Enviado',
  [PedidoStatus.Entregue]: 'Entregue',
  [PedidoStatus.Cancelado]: 'Cancelado',
}

export const PedidoStatusColor: Record<PedidoStatus, string> = {
  [PedidoStatus.Pendente]: '#6b7280',
  [PedidoStatus.AguardandoReserva]: '#d97706',
  [PedidoStatus.Confirmado]: '#2563eb',
  [PedidoStatus.EmPreparacao]: '#7c3aed',
  [PedidoStatus.Enviado]: '#0891b2',
  [PedidoStatus.Entregue]: '#16a34a',
  [PedidoStatus.Cancelado]: '#dc2626',
}

export interface ItemPedidoDto {
  id: string
  produtoId: string
  produtoNome: string
  precoUnitario: number
  quantidade: number
  subtotal: number
}

export interface AdicionarItemDto {
  produtoId: string
  produtoNome: string
  precoUnitario: number
  quantidade: number
}

export interface PedidoDto {
  id: string
  clienteId: string
  clienteNome: string
  status: PedidoStatus
  valorTotal: number
  observacao: string | null
  itens: ItemPedidoDto[]
  criadoEm: string
  atualizadoEm: string
}

export interface CriarPedidoDto {
  clienteId: string
  observacao: string | null
  itens: AdicionarItemDto[]
}
