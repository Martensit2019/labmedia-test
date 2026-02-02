<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app">
    <nav class="nav">
      <RouterLink to="/form" active-class="active">Форма</RouterLink>
      <RouterLink to="/http" active-class="active">HTTP запрос</RouterLink>
    </nav>
    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  font-family: system-ui, sans-serif;
}
.nav {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  background: #f0f0f0;
  border-bottom: 1px solid #ddd;
}
.nav a {
  color: #333;
  text-decoration: none;
  font-weight: 500;
}
.nav a:hover {
  text-decoration: underline;
}
.nav a.active {
  color: #42b883;
}
main {
  padding: 1rem;
}
</style>
