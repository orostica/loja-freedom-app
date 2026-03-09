import { defineStore } from 'pinia'
import { ref } from 'vue'
import { categoriaApi, produtoApi } from '@/api/catalogo'
import type { CategoriaDto, ProdutoDto, CriarCategoriaDto, AtualizarCategoriaDto, CriarProdutoDto, AtualizarProdutoDto } from '@/types/catalogo'

export const useCatalogoStore = defineStore('catalogo', () => {
  const categorias = ref<CategoriaDto[]>([])
  const produtos = ref<ProdutoDto[]>([])
  const carregando = ref(false)
  const erro = ref<string | null>(null)

  async function carregarCategorias() {
    carregando.value = true
    erro.value = null
    try {
      categorias.value = await categoriaApi.listar()
    } catch {
      erro.value = 'Erro ao carregar categorias.'
    } finally {
      carregando.value = false
    }
  }

  async function criarCategoria(dto: CriarCategoriaDto) {
    const nova = await categoriaApi.criar(dto)
    categorias.value.push(nova)
    return nova
  }

  async function atualizarCategoria(id: string, dto: AtualizarCategoriaDto) {
    const atualizada = await categoriaApi.atualizar(id, dto)
    const idx = categorias.value.findIndex(c => c.id === id)
    if (idx !== -1) categorias.value[idx] = atualizada
    return atualizada
  }

  async function removerCategoria(id: string) {
    await categoriaApi.remover(id)
    categorias.value = categorias.value.filter(c => c.id !== id)
  }

  async function carregarProdutos(categoriaId?: string) {
    carregando.value = true
    erro.value = null
    try {
      produtos.value = categoriaId
        ? await produtoApi.listarPorCategoria(categoriaId)
        : await produtoApi.listar()
    } catch {
      erro.value = 'Erro ao carregar produtos.'
    } finally {
      carregando.value = false
    }
  }

  async function criarProduto(dto: Omit<CriarProdutoDto, 'id'>) {
    const novo = await produtoApi.criar({ ...dto, id: crypto.randomUUID() })
    produtos.value.push(novo)
    return novo
  }

  async function atualizarProduto(id: string, dto: AtualizarProdutoDto) {
    const atualizado = await produtoApi.atualizar(id, dto)
    const idx = produtos.value.findIndex(p => p.id === id)
    if (idx !== -1) produtos.value[idx] = atualizado
    return atualizado
  }

  async function removerProduto(id: string) {
    await produtoApi.remover(id)
    produtos.value = produtos.value.filter(p => p.id !== id)
  }

  return {
    categorias,
    produtos,
    carregando,
    erro,
    carregarCategorias,
    criarCategoria,
    atualizarCategoria,
    removerCategoria,
    carregarProdutos,
    criarProduto,
    atualizarProduto,
    removerProduto,
  }
})
