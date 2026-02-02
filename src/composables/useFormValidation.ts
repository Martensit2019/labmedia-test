import { ref, computed, type Ref } from 'vue'

export type ValidatorFn = (
  value: unknown,
  formData?: Record<string, unknown>
) => string | true

export type BuiltinRule =
  | { type: 'required'; message?: string }
  | { type: 'minLength'; min: number; message?: string }
  | { type: 'maxLength'; max: number; message?: string }
  | { type: 'pattern'; pattern: RegExp; message?: string }
  | { type: 'email'; message?: string }
  | { type: 'min'; min: number; message?: string }
  | { type: 'max'; max: number; message?: string }
  | { type: 'custom'; validate: ValidatorFn }

export type ValidationRule = ValidatorFn | BuiltinRule

export type ValidationSchema = Record<string, ValidationRule[]>

export interface FieldState {
  value: unknown
  errors: string[]
  touched: boolean
  valid: boolean
}

export interface UseFormValidationOptions<T extends Record<string, unknown> = Record<string, unknown>> {
  initialValues?: T
  rules: ValidationSchema
}

const runRule = (
  rule: ValidationRule,
  value: unknown,
  formData: Record<string, unknown>
): string | true => {
  if (typeof rule === 'function') {
    return rule(value, formData)
  }
  switch (rule.type) {
    case 'required': {
      const empty =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0)
      return empty ? rule.message ?? 'Обязательное поле' : true
    }
    case 'minLength': {
      const s = value != null ? String(value) : ''
      return s.length >= rule.min ? true : rule.message ?? `Минимум ${rule.min} символов`
    }
    case 'maxLength': {
      const s = value != null ? String(value) : ''
      return s.length <= rule.max ? true : rule.message ?? `Максимум ${rule.max} символов`
    }
    case 'pattern':
      return rule.pattern.test(String(value ?? '')) ? true : rule.message ?? 'Неверный формат'
    case 'email': {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return re.test(String(value ?? '')) ? true : rule.message ?? 'Некорректный email'
    }
    case 'min': {
      const n = Number(value)
      return !Number.isNaN(n) && n >= rule.min ? true : rule.message ?? `Минимум ${rule.min}`
    }
    case 'max': {
      const n = Number(value)
      return !Number.isNaN(n) && n <= rule.max ? true : rule.message ?? `Максимум ${rule.max}`
    }
    case 'custom':
      return rule.validate(value, formData)
    default:
      return true
  }
}

const validateField = (
  value: unknown,
  rules: ValidationRule[],
  formData: Record<string, unknown>
): string[] => {
  const errors: string[] = []
  for (const rule of rules) {
    const result = runRule(rule, value, formData)
    if (result !== true) errors.push(result)
  }
  return errors
}

export const useFormValidation = <T extends Record<string, unknown> = Record<string, unknown>>(
  options: UseFormValidationOptions<T>
) => {
  const { rules } = options
  const fieldNames = Object.keys(rules)

  const formData = ref({ ...options.initialValues }) as Ref<T>

  const fieldErrors = ref<Record<string, string[]>>(
    Object.fromEntries(fieldNames.map((name) => [name, []]))
  ) as Ref<Record<string, string[]>>

  const touched = ref<Record<string, boolean>>(
    Object.fromEntries(fieldNames.map((name) => [name, false]))
  ) as Ref<Record<string, boolean>>

  const runValidation = (): Record<string, string[]> => {
    const data = formData.value as Record<string, unknown>
    const next: Record<string, string[]> = {}
    for (const name of fieldNames) {
      const fieldRules = rules[name]
      if (!fieldRules?.length) {
        next[name] = []
        continue
      }
      next[name] = validateField(data[name], fieldRules, data)
    }
    fieldErrors.value = next
    return next
  }

  const validate = (): boolean => {
    const errors = runValidation()
    return Object.values(errors).every((arr) => arr.length === 0)
  }

  const validateSingleField = (name: string): string[] => {
    const fieldRules = rules[name]
    if (!fieldRules?.length) return []
    const data = formData.value as Record<string, unknown>
    const errs = validateField(data[name], fieldRules, data)
    fieldErrors.value = { ...fieldErrors.value, [name]: errs }
    return errs
  }

  const setTouched = (name: string, value = true): void => {
    touched.value = { ...touched.value, [name]: value }
  }

  const fieldStates = computed<Record<string, FieldState>>(() => {
    const data = formData.value as Record<string, unknown>
    const result: Record<string, FieldState> = {}
    for (const name of fieldNames) {
      result[name] = {
        value: data[name],
        errors: fieldErrors.value[name] ?? [],
        touched: touched.value[name] ?? false,
        valid: (fieldErrors.value[name] ?? []).length === 0,
      }
    }
    return result
  })

  const isValid = computed(() =>
    Object.values(fieldErrors.value).every((arr) => arr.length === 0)
  )

  const hasErrors = computed(() =>
    Object.values(fieldErrors.value).some((arr) => arr.length > 0)
  )

  return {
    formData,
    fieldErrors,
    touched,
    fieldStates,
    isValid,
    hasErrors,
    validate,
    validateSingleField,
    setTouched,
    runValidation,
  }
}
