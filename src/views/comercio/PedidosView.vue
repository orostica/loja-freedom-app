<template>
  <div class="page">
    <div class="page-header">
      <h2>Pedidos</h2>
      <button class="btn btn-primary" @click="abrirModalNovo">+ Novo Pedido</button>
    </div>

    <div v-if="store.erro" class="alert-error">{{ store.erro }}</div>
    <div v-if="store.carregando" class="loading">Carregando...</div>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Status</th>
          <th>Total</th>
          <th>Criado em</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in store.pedidos" :key="p.id">
          <td>{{ p.clienteNome }}</td>
          <td>
            <span class="badge" :style="{ background: statusCor(p.status) }">
              {{ PedidoStatusLabel[p.status] }}
            </span>
          </td>
          <td>{{ formatarPreco(p.valorTotal) }}</td>
          <td>{{ formatarData(p.criadoEm) }}</td>
          <td class="acoes">
            <button class="btn btn-sm btn-secondary" @click="verDetalhe(p.id)">Detalhe</button>
          </td>
        </tr>
        <tr v-if="store.pedidos.length === 0">
          <td colspan="5" class="empty">Nenhum pedido registrado.</td>
        </tr>
      </tbody>
    </table>

    <!-- Painel de detalhe do pedido (com SignalR) -->
    <div v-if="store.pedidoAtivo" class="modal-overlay" @click.self="fecharDetalhe">
      <div class="modal modal-lg">
        <div class="detalhe-header">
          <h3>Pedido #{{ store.pedidoAtivo.id.slice(0, 8) }}...</h3>
          <button class="btn-close" @click="fecharDetalhe">✕</button>
        </div>

        <div class="detalhe-info">
          <div>
            <span class="label">Cliente:</span> {{ store.pedidoAtivo.clienteNome }}
          </div>
          <div>
            <span class="label">Status:</span>
            <span class="badge badge-lg" :style="{ background: statusCor(store.pedidoAtivo.status) }">
              {{ PedidoStatusLabel[store.pedidoAtivo.status] }}
            </span>
          </div>
          <div v-if="store.pedidoAtivo.observacao">
            <span class="label">Observação:</span> {{ store.pedidoAtivo.observacao }}
          </div>
        </div>

        <table class="table table-compact">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Qtd</th>
              <th>Preço unit.</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in store.pedidoAtivo.itens" :key="item.id">
              <td>{{ item.produtoNome }}</td>
              <td>{{ item.quantidade }}</td>
              <td>{{ formatarPreco(item.precoUnitario) }}</td>
              <td>{{ formatarPreco(item.subtotal) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" class="text-right"><strong>Total</strong></td>
              <td><strong>{{ formatarPreco(store.pedidoAtivo.valorTotal) }}</strong></td>
            </tr>
          </tfoot>
        </table>

        <div class="detalhe-acoes">
          <button
            v-if="podeAvancar(store.pedidoAtivo.status)"
            class="btn btn-primary"
            :disabled="acaoEmAndamento"
            @click="avancar(store.pedidoAtivo.id)"
          >
            {{ labelAvancar(store.pedidoAtivo.status) }}
          </button>
          <button
            v-if="podeCancelar(store.pedidoAtivo.status)"
            class="btn btn-danger"
            :disabled="acaoEmAndamento"
            @click="cancelar(store.pedidoAtivo.id)"
          >
            Cancelar pedido
          </button>
        </div>
      </div>
    </div>

    <!-- Modal novo pedido -->
    <div v-if="modalNovo.aberto" class="modal-overlay" @click.self="fecharModalNovo">
      <div class="modal modal-lg">
        <h3>Novo Pedido</h3>
        <form @submit.prevent="criarPedido">
          <label>
            Cliente *
            <select v-model="modalNovo.clienteId" required>
              <option value="">Selecione...</option>
              <option v-for="c in store.clientes" :key="c.id" :value="c.id">
                {{ c.nome }}
              </option>
            </select>
          </label>
          <label>
            Observação
            <input v-model="modalNovo.observacao" />
          </label>

          <div class="itens-header">
            <strong>Itens do pedido</strong>
            <button type="button" class="btn btn-sm btn-secondary" @click="adicionarItem">+ Item</button>
          </div>

          <div v-for="(item, i) in modalNovo.itens" :key="i" class="item-row">
            <select v-model="item.produtoId" @change="preencherProduto(item)" required>
              <option value="">Produto...</option>
              <option v-for="p in catalogoProdutos" :key="p.id" :value="p.id">
                {{ p.nome }} — {{ formatarPreco(p.preco) }}
              </option>
            </select>
            <button type="button" class="btn btn-sm btn-danger" @click="removerItem(i)">✕</button>
          </div>

          <div v-if="modalNovo.itens.length === 0" class="empty">Adicione ao menos um item.</div>

          <div v-if="modalNovo.erro" class="alert-error">{{ modalNovo.erro }}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="fecharModalNovo">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="modalNovo.salvando || modalNovo.itens.length === 0">
              {{ modalNovo.salvando ? 'Criando...' : 'Criar Pedido' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { usePedidosStore } from '@/stores/pedidos'
import { useCatalogoStore } from '@/stores/catalogo'
import { PedidoStatus, PedidoStatusLabel, PedidoStatusColor } from '@/types/loja'
import type { AdicionarItemDto } from '@/types/loja'
import { ProdutoStatus } from '@/types/catalogo'
import type { ProdutoDto } from '@/types/catalogo'

const store = usePedidosStore()
const catalogoStore = useCatalogoStore()

const catalogoProdutos = computed(() =>
  catalogoStore.produtos.filter((p: ProdutoDto) => p.status === ProdutoStatus.Disponivel),
)

onMounted(async () => {
  await Promise.all([store.carregarPedidos(), store.carregarClientes(), catalogoStore.carregarProdutos()])
  await store.conectarLista()
})

onUnmounted(() => {
  store.desconectarLista()
})

const statusCor = (s: PedidoStatus) => PedidoStatusColor[s] ?? '#6b7280'
const formatarPreco = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const formatarData = (iso: string) => new Date(iso).toLocaleDateString('pt-BR')

const podeAvancar = (s: PedidoStatus) =>
  [PedidoStatus.Confirmado, PedidoStatus.EmPreparacao, PedidoStatus.Enviado].includes(s)

const podeCancelar = (s: PedidoStatus) =>
  [PedidoStatus.Pendente, PedidoStatus.AguardandoReserva, PedidoStatus.Confirmado].includes(s)

const labelAvancar = (s: PedidoStatus) => {
  if (s === PedidoStatus.Confirmado) return 'Iniciar Preparação'
  if (s === PedidoStatus.EmPreparacao) return 'Marcar como Enviado'
  if (s === PedidoStatus.Enviado) return 'Confirmar Entrega'
  return 'Avançar'
}

async function verDetalhe(id: string) {
  await store.abrirPedido(id)
}

function fecharDetalhe() {
  store.fecharPedido()
}

const acaoEmAndamento = ref(false)

async function avancar(id: string) {
  acaoEmAndamento.value = true
  try { await store.avancarStatus(id) } finally { acaoEmAndamento.value = false }
}

async function cancelar(id: string) {
  acaoEmAndamento.value = true
  try { await store.cancelarPedido(id) } finally { acaoEmAndamento.value = false }
}

const modalNovo = ref({
  aberto: false,
  clienteId: '',
  observacao: null as string | null,
  itens: [] as Array<{ produtoId: string; produtoNome: string; precoUnitario: number; quantidade: number }>,
  salvando: false,
  erro: null as string | null,
})

async function abrirModalNovo() {
  modalNovo.value = { aberto: true, clienteId: '', observacao: null, itens: [], salvando: false, erro: null }
  await catalogoStore.carregarProdutos()
}
function fecharModalNovo() { modalNovo.value.aberto = false }

function adicionarItem() {
  modalNovo.value.itens.push({ produtoId: '', produtoNome: '', precoUnitario: 0, quantidade: 1 })
}
function removerItem(i: number) { modalNovo.value.itens.splice(i, 1) }

function preencherProduto(item: { produtoId: string; produtoNome: string; precoUnitario: number; quantidade: number }) {
  const produto = catalogoProdutos.value.find((p: ProdutoDto) => p.id === item.produtoId)
  if (produto) {
    item.produtoNome = produto.nome
    item.precoUnitario = produto.preco
  }
}

async function criarPedido() {
  modalNovo.value.salvando = true
  modalNovo.value.erro = null
  try {
    const itens: AdicionarItemDto[] = modalNovo.value.itens.map(i => ({
      produtoId: i.produtoId,
      produtoNome: i.produtoNome,
      precoUnitario: i.precoUnitario,
      quantidade: i.quantidade,
    }))
    await store.criarPedido({
      clienteId: modalNovo.value.clienteId,
      observacao: modalNovo.value.observacao,
      itens,
    })
    fecharModalNovo()
  } catch {
    modalNovo.value.erro = 'Erro ao criar pedido.'
  } finally {
    modalNovo.value.salvando = false
  }
}
</script>

<style scoped>
.realtime-indicator {
  margin-left: 0.75rem;
  font-size: 0.75rem;
  color: #16a34a;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.detalhe-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}
.btn-close {
  background: none;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: #64748b;
  padding: 0.25rem 0.5rem;
}
.detalhe-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}
.detalhe-info .label { color: #64748b; margin-right: 0.5rem; }
.badge-lg { padding: 0.35rem 0.85rem; font-size: 0.9rem; }
.detalhe-acoes { display: flex; gap: 0.75rem; margin-top: 1.5rem; }
.item-row { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem; }
.item-row select { flex: 1; }
.itens-header { display: flex; justify-content: space-between; align-items: center; margin: 1rem 0 0.5rem; }
.text-right { text-align: right; }
</style>
