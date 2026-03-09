<template>
  <div class="app">
    <nav class="sidebar">
      <div class="sidebar-brand">
        <RouterLink to="/" class="brand-link">Loja Freedom</RouterLink>
      </div>

      <div class="nav-section">
        <div class="nav-label">Catálogo</div>
        <RouterLink to="/catalogo/categorias" class="nav-link">Categorias</RouterLink>
        <RouterLink to="/catalogo/produtos" class="nav-link">Produtos</RouterLink>
      </div>

      <div class="nav-section">
        <div class="nav-label">Comércio</div>
        <RouterLink to="/comercio/clientes" class="nav-link">Clientes</RouterLink>
        <RouterLink to="/comercio/pedidos" class="nav-link">Pedidos</RouterLink>
      </div>
    </nav>

    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  font-size: 14px;
  color: #1e293b;
  background: #f8fafc;
}

/* Layout */
.app { display: flex; min-height: 100vh; }

.sidebar {
  width: 220px;
  min-width: 220px;
  background: #1e293b;
  color: #cbd5e1;
  display: flex;
  flex-direction: column;
  padding: 1.5rem 0;
}

.sidebar-brand { padding: 0 1.25rem 1.5rem; border-bottom: 1px solid #334155; }
.brand-link {
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
}

.nav-section { padding: 1rem 0; }
.nav-label {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  padding: 0 1.25rem 0.5rem;
}
.nav-link {
  display: block;
  padding: 0.5rem 1.25rem;
  color: #94a3b8;
  text-decoration: none;
  transition: background 0.15s, color 0.15s;
  border-radius: 0;
}
.nav-link:hover { background: #334155; color: #e2e8f0; }
.nav-link.router-link-active { background: #0f172a; color: #fff; font-weight: 500; }

.content { flex: 1; overflow: auto; }

/* Componentes reutilizáveis (globais) */
.page { padding: 2rem; max-width: 1100px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.page-header h2 { font-size: 1.5rem; font-weight: 600; color: #1e293b; }

.search-bar { margin-bottom: 1rem; }
.search-bar input, .filters input, .filters select {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: #fff;
  min-width: 240px;
}
.filters { display: flex; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }

.table {
  width: 100%;
  border-collapse: collapse;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.06);
}
.table th {
  background: #f1f5f9;
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #475569;
}
.table td {
  padding: 0.75rem 1rem;
  border-top: 1px solid #f1f5f9;
  vertical-align: middle;
}
.table-compact td, .table-compact th { padding: 0.5rem 0.75rem; }
.table tbody tr:hover { background: #fafafa; }
.empty { text-align: center; color: #94a3b8; padding: 2rem !important; }
.acoes { display: flex; gap: 0.5rem; white-space: nowrap; }

/* Botões */
.btn {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: filter 0.15s;
  text-decoration: none;
  display: inline-block;
}
.btn:hover:not(:disabled) { filter: brightness(0.9); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary { background: #2563eb; color: #fff; }
.btn-secondary { background: #e2e8f0; color: #475569; }
.btn-danger { background: #dc2626; color: #fff; }
.btn-sm { padding: 0.3rem 0.65rem; font-size: 13px; }

/* Badge de status */
.badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 99px;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 500;
}

/* Modal */
.modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 100;
}
.modal {
  background: #fff;
  border-radius: 12px;
  padding: 2rem;
  width: 480px;
  max-width: 95vw;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
}
.modal-lg { width: 680px; }
.modal-sm { width: 380px; }
.modal h3 { font-size: 1.1rem; font-weight: 600; margin-bottom: 1.5rem; }
.modal label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}
.modal input, .modal select, .modal textarea {
  padding: 0.5rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  width: 100%;
}
.modal input:focus, .modal select:focus, .modal textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
}
.modal-footer { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1.5rem; }

/* Alertas */
.alert-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin-bottom: 1rem;
  font-size: 13px;
}
.loading { padding: 2rem; color: #94a3b8; text-align: center; }

/* Produto */
.produto-nome { font-weight: 500; }
.produto-desc { font-size: 12px; color: #94a3b8; margin-top: 2px; }
</style>
