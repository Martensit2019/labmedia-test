import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/form' },
    { path: '/form', name: 'form', component: () => import('@/views/FormPage.vue'), meta: { title: 'Форма' } },
    { path: '/http', name: 'http', component: () => import('@/views/HttpPage.vue'), meta: { title: 'HTTP запрос' } },
  ],
})
