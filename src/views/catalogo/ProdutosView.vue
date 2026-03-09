<template>
  <div class="page">
    <div class="page-header">
      <h2>Produtos</h2>
      <button class="btn btn-primary" @click="abrirModalNovo">+ Novo Produto</button>
    </div>

    <div v-if="store.erro" class="alert-error">{{ store.erro }}</div>

    <div class="filters">
      <select v-model="categoriaSelecionada" @change="filtrarPorCategoria">
        <option value="">Todas as categorias</option>
        <option v-for="cat in store.categorias" :key="cat.id" :value="cat.id">
          {{ cat.nome }}
        </option>
      </select>
      <input v-model="termo" placeholder="Pesquisar produtos..." @input="pesquisar" />
    </div>

    <div v-if="store.carregando" class="loading">Carregando...</div>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Nome</th>
          <th>Categoria</th>
          <th>Preço</th>
          <th>Status</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in lista" :key="p.id">
          <td>
            <div class="produto-cell">
              <img v-if="p.imagemUrl" :src="p.imagemUrl" :alt="p.nome" class="produto-thumb" />
              <div v-else class="produto-thumb produto-thumb-vazio"></div>
              <div>
                <div class="produto-nome">{{ p.nome }}</div>
                <div v-if="p.descricao" class="produto-desc">{{ p.descricao }}</div>
              </div>
            </div>
          </td>
          <td>{{ p.categoriaNome }}</td>
          <td>{{ formatarPreco(p.preco) }}</td>
          <td>
            <span class="badge" :style="{ background: badgeProduto(p.status) }">
              {{ ProdutoStatusLabel[p.status] }}
            </span>
          </td>
          <td class="acoes">
            <button class="btn btn-sm btn-secondary" @click="abrirModalEditar(p)">Editar</button>
            <button class="btn btn-sm btn-danger" @click="confirmarRemover(p)">Remover</button>
          </td>
        </tr>
        <tr v-if="lista.length === 0">
          <td colspan="5" class="empty">Nenhum produto encontrado.</td>
        </tr>
      </tbody>
    </table>

    <!-- Modal criar/editar -->
    <div v-if="modal.aberto" class="modal-overlay" @click.self="fecharModal">
      <div class="modal">
        <h3>{{ modal.editando ? 'Editar Produto' : 'Novo Produto' }}</h3>
        <form @submit.prevent="salvar">
          <label>
            Nome *
            <input v-model="modal.form.nome" required maxlength="200" />
          </label>
          <label>
            Descrição
            <textarea v-model="modal.form.descricao" rows="2"></textarea>
          </label>
          <label>
            Preço *
            <input v-model.number="modal.form.preco" type="number" min="0" step="0.01" required />
          </label>
          <label>
            URL da imagem
            <input v-model="modal.form.imagemUrl" placeholder="https://..." />
          </label>
          <label>
            Categoria *
            <select v-model="modal.form.categoriaId" required>
              <option value="">Selecione...</option>
              <option v-for="cat in store.categorias" :key="cat.id" :value="cat.id">
                {{ cat.nome }}
              </option>
            </select>
          </label>
          <div v-if="modal.erro" class="alert-error">{{ modal.erro }}</div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="fecharModal">Cancelar</button>
            <button type="submit" class="btn btn-primary" :disabled="modal.salvando">
              {{ modal.salvando ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal confirmar remoção -->
    <div v-if="confirmar.aberto" class="modal-overlay" @click.self="confirmar.aberto = false">
      <div class="modal modal-sm">
        <h3>Remover produto</h3>
        <p>Deseja remover <strong>{{ confirmar.alvo?.nome }}</strong>?</p>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="confirmar.aberto = false">Cancelar</button>
          <button class="btn btn-danger" :disabled="confirmar.removendo" @click="remover">
            {{ confirmar.removendo ? 'Removendo...' : 'Remover' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCatalogoStore } from '@/stores/catalogo'
import { produtoApi } from '@/api/catalogo'
import type { ProdutoDto } from '@/types/catalogo'
import { ProdutoStatus, ProdutoStatusLabel } from '@/types/catalogo'

const store = useCatalogoStore()
const termo = ref('')
const categoriaSelecionada = ref('')
const resultadoPesquisa = ref<ProdutoDto[] | null>(null)

const lista = computed(() => resultadoPesquisa.value ?? store.produtos)

onMounted(async () => {
  await Promise.all([store.carregarCategorias(), store.carregarProdutos()])
})

async function pesquisar() {
  if (!termo.value.trim()) {
    resultadoPesquisa.value = null
    return
  }
  resultadoPesquisa.value = await produtoApi.pesquisar(termo.value)
}

async function filtrarPorCategoria() {
  termo.value = ''
  resultadoPesquisa.value = null
  await store.carregarProdutos(categoriaSelecionada.value || undefined)
}

const badgeProduto = (status: ProdutoStatus) =>
  status === ProdutoStatus.Disponivel ? '#16a34a' : status === ProdutoStatus.Reservado ? '#d97706' : '#dc2626'

const formatarPreco = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const modalFormVazio = () => ({ nome: '', descricao: null as string | null, preco: 0, imagemUrl: null as string | null, categoriaId: '', coverImageUrl: null as string | null })

const modal = ref({
  aberto: false, editando: false, produtoId: '',
  form: modalFormVazio(), salvando: false, erro: null as string | null,
})

function abrirModalNovo() {
  modal.value = { aberto: true, editando: false, produtoId: '', form: modalFormVazio(), salvando: false, erro: null }
}

function abrirModalEditar(p: ProdutoDto) {
  modal.value = {
    aberto: true, editando: true, produtoId: p.id,
    form: { nome: p.nome, descricao: p.descricao, preco: p.preco, imagemUrl: p.imagemUrl, categoriaId: p.categoriaId, coverImageUrl: p.imagemUrl },
    salvando: false, erro: null,
  }
}

function fecharModal() { modal.value.aberto = false }

async function salvar() {
  modal.value.salvando = true
  modal.value.erro = null
  try {
    if (modal.value.editando) {
      await store.atualizarProduto(modal.value.produtoId, {
        nome: modal.value.form.nome,
        descricao: modal.value.form.descricao,
        preco: modal.value.form.preco,
        imagemUrl: modal.value.form.imagemUrl,
        categoriaId: modal.value.form.categoriaId,
        coverImageUrl: modal.value.form.coverImageUrl,
      })
    } else {
      await store.criarProduto({
        nome: modal.value.form.nome,
        descricao: modal.value.form.descricao,
        preco: modal.value.form.preco,
        coverImageUrl: modal.value.form.imagemUrl,
        categoriaId: modal.value.form.categoriaId,
      })
    }
    fecharModal()
  } catch {
    modal.value.erro = 'Erro ao salvar produto.'
  } finally {
    modal.value.salvando = false
  }
}

const confirmar = ref({ aberto: false, alvo: null as ProdutoDto | null, removendo: false })
function confirmarRemover(p: ProdutoDto) { confirmar.value = { aberto: true, alvo: p, removendo: false } }
async function remover() {
  if (!confirmar.value.alvo) return
  confirmar.value.removendo = true
  try {
    await store.removerProduto(confirmar.value.alvo.id)
    confirmar.value.aberto = false
  } finally { confirmar.value.removendo = false }
}
</script>

<style scoped>
.produto-cell {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}
.produto-thumb {
  width: 2.5rem;
  height: 2.5rem;
  object-fit: cover;
  border-radius: 4px;
  flex-shrink: 0;
}
.produto-thumb-vazio {
  background: #e2e8f0;
}
</style>
