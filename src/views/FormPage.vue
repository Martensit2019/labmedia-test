<script setup lang="ts">
import { ref } from 'vue'
import type { BuiltinRule } from '@/composables/useFormValidation'
import FormField from '@/components/ui/FormField.vue'
import Button from '@/components/ui/Button.vue'
import { useFormValidation } from '@/composables/useFormValidation'

type FieldType = 'text' | 'email' | 'number'

interface FormFieldConfig {
  key: string
  label: string
  type: FieldType
  rules: BuiltinRule[]
}

const formFields: FormFieldConfig[] = [
  {
    key: 'name',
    label: 'Имя',
    type: 'text',
    rules: [
      { type: 'required', message: 'Введите имя' },
      { type: 'minLength', min: 2, message: 'Минимум 2 символа' },
    ],
  },
  {
    key: 'surname',
    label: 'Фамилия',
    type: 'text',
    rules: [],
  },
  {
    key: 'email',
    label: 'Email',
    type: 'email',
    rules: [
      { type: 'required', message: 'Введите email' },
      { type: 'email', message: 'Некорректный email' },
    ],
  },
  {
    key: 'age',
    label: 'Возраст',
    type: 'number',
    rules: [
      { type: 'min', min: 18, message: 'Возраст от 18' },
      { type: 'max', max: 120, message: 'Некорректный возраст' },
    ],
  },
]

const initialValues = Object.fromEntries(
  formFields.map((f) => [f.key, f.type === 'number' ? '' : ''])
)
const rules = Object.fromEntries(formFields.map((f) => [f.key, f.rules]))

const { formData, fieldErrors, isValid, validate, setTouched, validateSingleField } = useFormValidation({
  initialValues,
  rules,
})

const hasAttemptedSubmit = ref(false)

const onFieldUpdate = (key: string, value: string | number) => {
  (formData.value as Record<string, unknown>)[key] = value
  validateSingleField(key)
}

const onSubmit = () => {
  hasAttemptedSubmit.value = true
  if (!validate()) return
  console.log('Форма валидна:', formData.value)
}
</script>

<template>
  <div class="page">
    <h1>Форма (useFormValidation)</h1>
    <form @submit.prevent="onSubmit" class="form">
      <FormField
        v-for="field in formFields"
        :key="field.key"
        :model-value="formData[field.key] ?? ''"
        :label="field.label"
        :type="field.type"
        :error="hasAttemptedSubmit ? fieldErrors[field.key]?.[0] : undefined"
        @update:model-value="(v) => onFieldUpdate(field.key, v)"
        @blur="setTouched(field.key)"
      />
      <p v-if="hasAttemptedSubmit" class="meta" :class="isValid ? 'meta--valid' : 'meta--invalid'">Валидна: {{ isValid ? 'да' : 'нет' }}</p>
      <Button type="submit">Отправить форму</Button>
    </form>
  </div>
</template>

<style scoped>
.page {
  max-width: 400px;
  margin: 0 auto;
  padding: 1rem;
  font-family: system-ui, sans-serif;
}
.meta {
  font-size: 0.875rem;
  margin: 0.5rem 0 1rem;
}
.meta--valid {
  color: #0a0;
}
.meta--invalid {
  color: #c00;
}
</style>
