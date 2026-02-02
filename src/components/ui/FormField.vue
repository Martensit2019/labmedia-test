<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string | number
    label: string
    type?: 'text' | 'email' | 'number'
    error?: string
  }>(),
  { type: 'text' }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  blur: []
}>()

const onInput = (e: Event) => {
  const el = e.target as HTMLInputElement
  const val = props.type === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value
  emit('update:modelValue', val)
}

const onBlur = () => {
  emit('blur')
}
</script>

<template>
  <div class="field">
    <label>{{ label }}</label>
    <input
      :value="modelValue"
      :type="type"
      :class="{ 'input--error': error }"
      @input="onInput"
      @blur="onBlur"
    />
    <span v-if="error" class="error">{{ error }}</span>
  </div>
</template>

<style scoped>
.field {
  margin-bottom: 1rem;
}
label {
  display: block;
  margin-bottom: 0.25rem;
  font-weight: 500;
}
input {
  width: 100%;
  padding: 0.5rem;
  box-sizing: border-box;
  border: 1px solid #888;
  outline: none;
}
input.input--error {
  border-color: #c00;
}
.error {
  color: #c00;
  font-size: 0.875rem;
  margin-top: 0.25rem;
  display: block;
}
</style>
