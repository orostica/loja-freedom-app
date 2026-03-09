<template>
  <div class="home">
    <h1>Loja Freedom</h1>
    <p class="subtitle">Painel de administração</p>
    <div class="cards">
      <RouterLink to="/catalogo/categorias" class="card">
        <div class="card-icon">📂</div>
        <div class="card-title">Categorias</div>
        <div class="card-desc">Gerencie as categorias do catálogo</div>
      </RouterLink>
      <RouterLink to="/catalogo/produtos" class="card">
        <div class="card-icon">📦</div>
        <div class="card-title">Produtos</div>
        <div class="card-desc">Gerencie o catálogo de produtos</div>
      </RouterLink>
      <RouterLink to="/comercio/clientes" class="card">
        <div class="card-icon">👤</div>
        <div class="card-title">Clientes</div>
        <div class="card-desc">Gerencie os clientes da loja</div>
      </RouterLink>
      <RouterLink to="/comercio/pedidos" class="card">
        <div class="card-icon">🛒</div>
        <div class="card-title">Pedidos</div>
        <div class="card-desc">Acompanhe pedidos em tempo real</div>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.home {
  text-align: center;
  padding: 3rem 1rem;
}
h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.5rem;
}
.subtitle {
  color: #64748b;
  margin-bottom: 3rem;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  max-width: 900px;
  margin: 0 auto;
}
.card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 2rem 1.5rem;
  text-decoration: none;
  color: inherit;
  transition: box-shadow 0.2s, transform 0.2s;
  display: block;
}
.card:hover {
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}
.card-icon { font-size: 2.5rem; margin-bottom: 1rem; }
.card-title { font-weight: 600; font-size: 1.1rem; color: #1e293b; margin-bottom: 0.5rem; }
.card-desc { font-size: 0.875rem; color: #64748b; }
</style>
