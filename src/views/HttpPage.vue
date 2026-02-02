<script setup lang="ts">
import Button from '@/components/ui/Button.vue'
import { useHttp, formatHttpError } from '@/composables/useHttp'
import { useHttpPageActions } from '@/composables/useHttpPageActions'

const BASE = 'https://dummy-json.mock.beeceptor.com'
const api = useHttp<{ id: number; title: string }[]>({
  url: `${BASE}/posts`,
  method: 'GET',
  timeout: 15_000,
})

const { loading, isSuccess, error, data } = api
const { hasRequested, onFetchSuccess, onFetchError } = useHttpPageActions(api)
</script>

<template>
  <div class="page">
    <h1>HTTP запрос (useHttp)</h1>
    <div class="buttons">
      <button type="button" @click="onFetchSuccess">
        Загрузить посты без ошибки
      </button>
      <button type="button" @click="onFetchError">
        Загрузить посты с ошибкой
      </button>
    </div>
    <template v-if="hasRequested">
      <p v-if="loading" class="muted">Идёт запрос…</p>
      <p v-else-if="isSuccess" class="success">Посты загружены</p>
      <p v-else class="error">
        Ошибка: {{ error != null ? formatHttpError(error) : 'Ошибка запроса' }}
      </p>
    </template>
    <ul v-if="data?.length">
      <li v-for="post in data" :key="post.id">{{ post.title }}</li>
    </ul>
  </div>
</template>

<style scoped>
.page {
  max-width: 500px;
  margin: 0 auto;
  padding: 1rem;
  font-family: system-ui, sans-serif;
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.muted {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}
.success {
  color: #0a6b0a;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}
.error {
  color: #c00;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}
ul {
  margin-top: 0.5rem;
  padding-left: 1.25rem;
}
li {
  margin: 0.25rem 0;
}
</style>
