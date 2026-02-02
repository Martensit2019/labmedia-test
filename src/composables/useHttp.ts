import { ref, type Ref } from 'vue'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export interface UseHttpOptions<T = unknown> {
  url: string
  method?: HttpMethod
  headers?: Record<string, string> | Headers
  body?: BodyInit | object
  params?: Record<string, string | number | boolean | undefined>
  credentials?: RequestCredentials
  cache?: RequestCache
  redirect?: RequestRedirect
  signal?: AbortSignal
  timeout?: number
  parseResponse?: (response: Response) => Promise<T>
  immediate?: boolean
}

export interface UseHttpReturn<T = unknown> {
  data: Ref<T | null>
  status: Ref<number | null>
  statusText: Ref<string>
  loading: Ref<boolean>
  isSuccess: Ref<boolean>
  isError: Ref<boolean>
  error: Ref<Error | string | null>
  responseHeaders: Ref<Headers | null>
  execute: (overrides?: Partial<UseHttpOptions<T>>) => Promise<T | null>
  reset: () => void
}

export const formatHttpError = (err: unknown): string => {
  if (err == null) return ''
  if (err instanceof Error) {
    if (err.message.includes('Failed to fetch') || err.name === 'TypeError') {
      return 'Сеть недоступна или таймаут. Проверьте интернет и CORS.'
    }
    return err.message
  }
  if (typeof err === 'object') {
    const o = err as { message?: string }
    return o?.message ?? JSON.stringify(err)
  }
  return String(err)
}

const defaultParseResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    const text = await response.text()
    if (!text.trim()) return undefined as T
    return JSON.parse(text) as T
  }
  return response.text() as unknown as T
}

const buildUrl = (url: string, params?: Record<string, string | number | boolean | undefined>): string => {
  if (!params || Object.keys(params).length === 0) return url
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      search.set(key, String(value))
    }
  }
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}${search.toString()}`
}

export const useHttp = <T = unknown>(options: UseHttpOptions<T>): UseHttpReturn<T> => {
  const data = ref<T | null>(null) as Ref<T | null>
  const status = ref<number | null>(null)
  const statusText = ref('')
  const loading = ref(false)
  const isSuccess = ref(false)
  const isError = ref(false)
  const error = ref<Error | string | null>(null) as Ref<Error | string | null>
  const responseHeaders = ref<Headers | null>(null)

  const reset = (): void => {
    data.value = null
    status.value = null
    statusText.value = ''
    loading.value = false
    isSuccess.value = false
    isError.value = false
    error.value = null
    responseHeaders.value = null
  }

  const execute = async (overrides?: Partial<UseHttpOptions<T>>): Promise<T | null> => {
    const opts = { ...options, ...overrides }
    const url = buildUrl(opts.url, opts.params)
    let body: BodyInit | undefined
    if (opts.body !== undefined) {
      body =
        typeof opts.body === 'object' && !(opts.body instanceof FormData) && !(opts.body instanceof URLSearchParams) && !(opts.body instanceof Blob) && !(opts.body instanceof ArrayBuffer)
          ? JSON.stringify(opts.body)
          : (opts.body as BodyInit)
    }
    const isJsonBody =
      typeof opts.body === 'object' &&
      opts.body !== null &&
      !(opts.body instanceof FormData) &&
      !(opts.body instanceof URLSearchParams) &&
      !(opts.body instanceof Blob) &&
      !(opts.body instanceof ArrayBuffer)
    const defaultHeaders: Record<string, string> = isJsonBody ? { 'Content-Type': 'application/json' } : {}
    const headers =
      opts.headers instanceof Headers
        ? opts.headers
        : new Headers({ ...defaultHeaders, ...opts.headers })

    loading.value = true
    isSuccess.value = false
    isError.value = false
    error.value = null
    status.value = null
    statusText.value = ''
    responseHeaders.value = null

    const timeoutMs = opts.timeout ?? (overrides && 'timeout' in overrides ? (overrides as { timeout?: number }).timeout : undefined)
    let timeoutId: ReturnType<typeof setTimeout> | undefined
    const controller = timeoutMs != null ? new AbortController() : null
    if (controller != null && timeoutMs != null) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs)
    }
    const finalSignal = controller?.signal ?? opts.signal

    try {
      const response = await fetch(url, {
        method: opts.method ?? 'GET',
        headers,
        body: opts.method === 'GET' || opts.method === 'HEAD' ? undefined : body,
        credentials: opts.credentials,
        cache: opts.cache,
        redirect: opts.redirect,
        signal: finalSignal,
      })
      if (timeoutId != null) clearTimeout(timeoutId)

      status.value = response.status
      statusText.value = response.statusText
      responseHeaders.value = response.headers
      loading.value = false

      const parse = opts.parseResponse ?? defaultParseResponse
      const result = await parse(response) as T
      data.value = result

      if (response.ok) {
        isSuccess.value = true
        return result
      }

      isError.value = true
      error.value =
        typeof result === 'string' ? result : new Error(response.statusText || `HTTP ${response.status}`)
      return null
    } catch (e) {
      if (timeoutId != null) clearTimeout(timeoutId)
      isError.value = true
      const err = e instanceof Error ? e : new Error(String(e))
      if (err.name === 'AbortError') {
        error.value = timeoutMs != null ? new Error('Таймаут запроса') : err
      } else {
        error.value = err
      }
      data.value = null
      return null
    } finally {
      loading.value = false
    }
  }

  if (options.immediate) {
    void execute()
  }

  return {
    data,
    status,
    statusText,
    loading,
    isSuccess,
    isError,
    error,
    responseHeaders,
    execute,
    reset,
  }
}
