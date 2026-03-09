<template>
  <div class="page">
    <div class="page-header">
      <h2>Clientes</h2>
      <button class="btn btn-primary" @click="abrirModalNovo">+ Novo Cliente</button>
    </div>

    <div v-if="store.erro" class="alert-error">{{ store.erro }}</div>
    <div v-if="store.carregando" class="loading">Carregando...</div>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Nome</th>
          <th>E-mail</th>
          <th>CPF</th>
          <th>Telefone</th>
          <th>Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="c in store.clientes" :key="c.id">
          <td>{{ c.nome }}</td>
          <td>{{ c.email }}</td>
          <td>{{ c.cpf }}</td>
          <td>{{ c.telefone ?? '—' }}</td>
          <td class="acoes">
            <button class="btn btn-sm btn-secondary" @click="abrirModalEditar(c)">Editar</button>
            <button class="btn btn-sm btn-danger" @click="confirmarRemover(c)">Remover</button>
          </td>
        </tr>
        <tr v-if="store.clientes.length === 0">
          <td colspan="5" class="empty">Nenhum cliente cadastrado.</td>
        </tr>
      </tbody>
    </table>

    <!-- Modal criar/editar -->
    <div v-if="modal.aberto" class="modal-overlay" @click.self="fecharModal">
      <div class="modal">
        <h3>{{ modal.editando ? 'Editar Cliente' : 'Novo Cliente' }}</h3>
        <form @submit.prevent="salvar">
          <label>
            Nome *
            <input v-model="modal.form.nome" required />
          </label>
          <label>
            E-mail *
            <input v-model="modal.form.email" type="email" required />
          </label>
          <label v-if="!modal.editando">
            CPF *
            <input v-model="modal.form.cpf" required maxlength="14" placeholder="000.000.000-00" />
          </label>
          <label>
            Telefone
            <input v-model="modal.form.telefone" />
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
        <h3>Remover cliente</h3>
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
import { onMounted, ref } from 'vue'
import { usePedidosStore } from '@/stores/pedidos'
import type { ClienteDto } from '@/types/loja'

const store = usePedidosStore()

onMounted(() => store.carregarClientes())

const modalFormVazio = () => ({ nome: '', email: '', cpf: '', telefone: null as string | null })

const modal = ref({
  aberto: false, editando: false, clienteId: '',
  form: modalFormVazio(), salvando: false, erro: null as string | null,
})

function abrirModalNovo() {
  modal.value = { aberto: true, editando: false, clienteId: '', form: modalFormVazio(), salvando: false, erro: null }
}

function abrirModalEditar(c: ClienteDto) {
  modal.value = {
    aberto: true, editando: true, clienteId: c.id,
    form: { nome: c.nome, email: c.email, cpf: c.cpf, telefone: c.telefone },
    salvando: false, erro: null,
  }
}

function fecharModal() { modal.value.aberto = false }

async function salvar() {
  modal.value.salvando = true
  modal.value.erro = null
  try {
    if (modal.value.editando) {
      await store.atualizarCliente(modal.value.clienteId, {
        nome: modal.value.form.nome,
        email: modal.value.form.email,
        telefone: modal.value.form.telefone,
      })
    } else {
      await store.criarCliente(modal.value.form)
    }
    fecharModal()
  } catch {
    modal.value.erro = 'Erro ao salvar cliente.'
  } finally {
    modal.value.salvando = false
  }
}

const confirmar = ref({ aberto: false, alvo: null as ClienteDto | null, removendo: false })
function confirmarRemover(c: ClienteDto) { confirmar.value = { aberto: true, alvo: c, removendo: false } }
async function remover() {
  if (!confirmar.value.alvo) return
  confirmar.value.removendo = true
  try {
    await store.removerCliente(confirmar.value.alvo.id)
    confirmar.value.aberto = false
  } finally { confirmar.value.removendo = false }
}
</script>
