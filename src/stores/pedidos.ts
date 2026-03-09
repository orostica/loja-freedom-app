import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as signalR from '@microsoft/signalr'
import { clienteApi, pedidoApi } from '@/api/loja'
import type { ClienteDto, PedidoDto, CriarClienteDto, AtualizarClienteDto, CriarPedidoDto } from '@/types/loja'
import { PedidoStatus } from '@/types/loja'
import { useCatalogoStore } from './catalogo'

export const usePedidosStore = defineStore('pedidos', () => {
  const clientes = ref<ClienteDto[]>([])
  const pedidos = ref<PedidoDto[]>([])
  const pedidoAtivo = ref<PedidoDto | null>(null)
  const carregando = ref(false)
  const erro = ref<string | null>(null)

  let hubLista: signalR.HubConnection | null = null
  let hubDetalhe: signalR.HubConnection | null = null

  async function carregarClientes() {
    carregando.value = true
    erro.value = null
    try {
      clientes.value = await clienteApi.listar()
    } catch {
      erro.value = 'Erro ao carregar clientes.'
    } finally {
      carregando.value = false
    }
  }

  async function criarCliente(dto: CriarClienteDto) {
    const novo = await clienteApi.criar(dto)
    clientes.value.push(novo)
    return novo
  }

  async function atualizarCliente(id: string, dto: AtualizarClienteDto) {
    const atualizado = await clienteApi.atualizar(id, dto)
    const idx = clientes.value.findIndex(c => c.id === id)
    if (idx !== -1) clientes.value[idx] = atualizado
    return atualizado
  }

  async function removerCliente(id: string) {
    await clienteApi.remover(id)
    clientes.value = clientes.value.filter(c => c.id !== id)
  }

  async function carregarPedidos() {
    carregando.value = true
    erro.value = null
    try {
      pedidos.value = await pedidoApi.listar()
    } catch {
      erro.value = 'Erro ao carregar pedidos.'
    } finally {
      carregando.value = false
    }
  }

  async function abrirPedido(id: string) {
    pedidoAtivo.value = await pedidoApi.buscar(id)
    await conectarDetalhe(id)
  }

  function fecharPedido() {
    desconectarDetalhe()
    pedidoAtivo.value = null
  }

  async function criarPedido(dto: CriarPedidoDto) {
    return await pedidoApi.criar(dto)
  }

  async function avancarStatus(id: string) {
    await pedidoApi.avancarStatus(id)
    await recarregarPedido(id)
  }

  async function cancelarPedido(id: string) {
    await pedidoApi.cancelar(id)
    await recarregarPedido(id)
  }

  async function recarregarPedido(id: string) {
    const atualizado = await pedidoApi.buscar(id)
    const idx = pedidos.value.findIndex(p => p.id === id)
    if (idx !== -1) pedidos.value[idx] = atualizado
    if (pedidoAtivo.value?.id === id) pedidoAtivo.value = atualizado
  }

  function criarConexao() {
    return new signalR.HubConnectionBuilder()
      .withUrl(import.meta.env.VITE_LOJA_HUB_URL)
      .withAutomaticReconnect()
      .build()
  }

  function registrarHandler(conn: signalR.HubConnection) {
    conn.on('StatusAtualizado', (payload: { pedidoId: string; status: string }) => {
      const novoStatus = PedidoStatus[payload.status as keyof typeof PedidoStatus]

      const idx = pedidos.value.findIndex(p => p.id === payload.pedidoId)
      if (idx !== -1) pedidos.value[idx] = { ...pedidos.value[idx], status: novoStatus }

      if (pedidoAtivo.value?.id === payload.pedidoId) {
        pedidoAtivo.value = { ...pedidoAtivo.value, status: novoStatus }
      }

      useCatalogoStore().carregarProdutos()
    })

    conn.on('PedidoCriado', async (payload: { pedidoId: string }) => {
      if (pedidos.value.some(p => p.id === payload.pedidoId)) return
      const novo = await pedidoApi.buscar(payload.pedidoId)
      pedidos.value.unshift(novo)
    })
  }

  async function conectarLista() {
    if (hubLista) return
    hubLista = criarConexao()
    registrarHandler(hubLista)
    await hubLista.start()
    await hubLista.invoke('EntrarGrupoTodosPedidos')
  }

  async function desconectarLista() {
    if (hubLista) {
      await hubLista.stop()
      hubLista = null
    }
  }

  async function conectarDetalhe(pedidoId: string) {
    await desconectarDetalhe()
    hubDetalhe = criarConexao()
    registrarHandler(hubDetalhe)
    await hubDetalhe.start()
    await hubDetalhe.invoke('EntrarGrupoPedido', pedidoId)
  }

  async function desconectarDetalhe() {
    if (hubDetalhe) {
      await hubDetalhe.stop()
      hubDetalhe = null
    }
  }

  return {
    clientes,
    pedidos,
    pedidoAtivo,
    carregando,
    erro,
    carregarClientes,
    criarCliente,
    atualizarCliente,
    removerCliente,
    carregarPedidos,
    conectarLista,
    desconectarLista,
    abrirPedido,
    fecharPedido,
    criarPedido,
    avancarStatus,
    cancelarPedido,
  }
})
