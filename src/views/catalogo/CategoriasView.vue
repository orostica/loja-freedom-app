<template>
  <div class="page">
    <div class="page-header">
      <h2>Categorias</h2>
      <button class="btn btn-primary" @click="abrirModalNova">+ Nova Categoria</button>
    </div>

    <div v-if="store.erro" class="alert-error">{{ store.erro }}</div>

    <div class="search-bar">
      <input v-model="termo" placeholder="Pesquisar categorias..." @input="pesquisar" />
    </div>

    <div v-if="store.carregando" class="loading">Carregando...</div>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Nome</th>
          <th>Descrição</th>
          <th>Criado em</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="cat in lista" :key="cat.id">
          <td>{{ cat.nome }}</td>
          <td>{{ cat.descricao ?? '—' }}</td>
          <td>{{ formatarData(cat.criadoEm) }}</td>
          <td class="acoes">
            <button class="btn btn-sm btn-secondary" @click="abrirModalEditar(cat)">Editar</button>
            <button class="btn btn-sm btn-danger" @click="confirmarRemover(cat)">Remover</button>
          </td>
        </tr>
        <tr v-if="lista.length === 0">
          <td colspan="4" class="empty">Nenhuma categoria encontrada.</td>
        </tr>
      </tbody>
    </table>

    <div v-if="modal.aberto" class="modal-overlay" @click.self="fecharModal">
      <div class="modal">
        <h3>{{ modal.editando ? 'Editar Categoria' : 'Nova Categoria' }}</h3>
        <form @submit.prevent="salvar">
          <label>
            Nome *
            <input v-model="modal.form.nome" required maxlength="100" />
          </label>
          <label>
            Descrição
            <textarea v-model="modal.form.descricao" rows="3"></textarea>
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

    <div v-if="confirmar.aberto" class="modal-overlay" @click.self="confirmar.aberto = false">
      <div class="modal modal-sm">
        <h3>Remover categoria</h3>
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
import type { CategoriaDto } from '@/types/catalogo'
import { categoriaApi } from '@/api/catalogo'

const store = useCatalogoStore()

const termo = ref('')
const resultadoPesquisa = ref<CategoriaDto[] | null>(null)

const lista = computed(() => resultadoPesquisa.value ?? store.categorias)

onMounted(() => store.carregarCategorias())

async function pesquisar() {
  if (!termo.value.trim()) {
    resultadoPesquisa.value = null
    return
  }
  resultadoPesquisa.value = await categoriaApi.pesquisar(termo.value)
}

const modal = ref({
  aberto: false,
  editando: false,
  categoriaId: '',
  form: { nome: '', descricao: '' as string | null },
  salvando: false,
  erro: null as string | null,
})

function abrirModalNova() {
  modal.value = { aberto: true, editando: false, categoriaId: '', form: { nome: '', descricao: null }, salvando: false, erro: null }
}

function abrirModalEditar(cat: CategoriaDto) {
  modal.value = { aberto: true, editando: true, categoriaId: cat.id, form: { nome: cat.nome, descricao: cat.descricao }, salvando: false, erro: null }
}

function fecharModal() { modal.value.aberto = false }

async function salvar() {
  modal.value.salvando = true
  modal.value.erro = null
  try {
    if (modal.value.editando) {
      await store.atualizarCategoria(modal.value.categoriaId, modal.value.form)
    } else {
      await store.criarCategoria(modal.value.form)
    }
    fecharModal()
  } catch {
    modal.value.erro = 'Erro ao salvar categoria.'
  } finally {
    modal.value.salvando = false
  }
}

const confirmar = ref({ aberto: false, alvo: null as CategoriaDto | null, removendo: false })

function confirmarRemover(cat: CategoriaDto) {
  confirmar.value = { aberto: true, alvo: cat, removendo: false }
}

async function remover() {
  if (!confirmar.value.alvo) return
  confirmar.value.removendo = true
  try {
    await store.removerCategoria(confirmar.value.alvo.id)
    confirmar.value.aberto = false
  } finally {
    confirmar.value.removendo = false
  }
}

function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR')
}
</script>
