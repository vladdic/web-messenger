<template>
  <div class="input-wrapper">
    <textarea
      v-model="draft"
      class="input"
      rows="1"
      placeholder="Напишите сообщение..."
      @keydown="handleKeydown"
    />
    <button
      class="send-btn"
      :disabled="!canSend"
      @click="emitSend"
    >
      Отправить
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue';

const emit = defineEmits<{
  (e: 'send', value: string): void;
}>();

const draft = ref('');

const canSend = computed(() => draft.value.trim().length > 0);

const resize = (el: HTMLTextAreaElement) => {
  el.style.height = 'auto';
  el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
};

watch(draft, async () => {
  await nextTick();
  const el = document.querySelector<HTMLTextAreaElement>('.input');
  if (el) resize(el);
});

const emitSend = () => {
  if (!canSend.value) return;
  const text = draft.value;
  draft.value = '';
  emit('send', text);
};

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    emitSend();
  }
};
</script>

<style scoped lang="scss">
.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  padding: 10px 14px 14px;
  border-top: 1px solid $color-border;
  background: rgba(15, 23, 42, 0.95);
}

.input {
  flex: 1;
  resize: none;
  border-radius: 14px;
  border: 1px solid rgba(75, 85, 99, 0.8);
  background: rgba(17, 24, 39, 0.95);
  color: $color-text;
  padding: 8px 10px;
  outline: none;
  font-size: 13px;
  line-height: 1.4;

  &::placeholder {
    color: $color-text-muted;
  }

  &:focus {
    border-color: $color-accent;
    box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.3);
  }
}

.send-btn {
  border: none;
  border-radius: 999px;
  padding: 8px 14px;
  background: linear-gradient(135deg, $color-accent, #6366f1);
  color: white;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(37, 99, 235, 0.4);
  transition: transform 0.06s ease, box-shadow 0.06s ease, opacity 0.1s ease;

  &:hover:enabled {
    transform: translateY(-1px);
    box-shadow: 0 12px 24px rgba(37, 99, 235, 0.6);
  }

  &:active:enabled {
    transform: translateY(0);
    box-shadow: 0 8px 16px rgba(37, 99, 235, 0.4);
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
    box-shadow: none;
  }
}

@media (max-width: 768px) {
  .input-wrapper {
    padding-inline: 10px;
  }
}
</style>

