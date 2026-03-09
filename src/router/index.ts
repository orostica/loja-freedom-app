import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/catalogo/categorias',
      component: () => import('@/views/catalogo/CategoriasView.vue'),
    },
    {
      path: '/catalogo/produtos',
      component: () => import('@/views/catalogo/ProdutosView.vue'),
    },
    {
      path: '/comercio/clientes',
      component: () => import('@/views/comercio/ClientesView.vue'),
    },
    {
      path: '/comercio/pedidos',
      component: () => import('@/views/comercio/PedidosView.vue'),
    },
  ],
})

export default router
