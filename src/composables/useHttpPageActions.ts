import { ref } from 'vue'
import type { UseHttpReturn } from './useHttp'

const BASE = 'https://dummy-json.mock.beeceptor.com'

export const useHttpPageActions = <T>(api: UseHttpReturn<T>) => {
  const hasRequested = ref(false)
  const { execute } = api

  const onFetchSuccess = () => {
    hasRequested.value = true
    execute({ url: `${BASE}/posts` })
  }

  const onFetchError = () => {
    hasRequested.value = true
    execute({ url: `${BASE}/posts/invalid` })
  }

  return { hasRequested, onFetchSuccess, onFetchError }
}
