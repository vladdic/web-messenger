<template>
  <div class="chat-window">
    <div v-if="!activeChat" class="empty-state">
      <h2>Выберите чат слева</h2>
      <p>История сообщений появится здесь.</p>
    </div>

    <template v-else>
      <header class="chat-header">
        <div class="left">
          <div class="avatar">
            <div class="avatar-circle">
              <span>{{ initials(activeChat.name) }}</span>
            </div>
            <span
              class="status-dot"
              :class="activeChat.online ? 'online' : 'offline'"
            ></span>
          </div>
          <div class="info">
            <div class="name">{{ activeChat.name }}</div>
            <div class="status">
              <span
                class="status-indicator"
                :class="activeChat.online ? 'online' : 'offline'"
              ></span>
              <span>{{ activeChat.online ? 'Онлайн' : 'Оффлайн' }}</span>
            </div>
          </div>
        </div>
      </header>

      <div
        ref="messagesEl"
        class="messages scroll-y"
      >
        <transition-group name="message-fade">
          <div
            v-for="message in messages"
            :key="message.id"
            class="message-row"
            :class="message.author === 'me' ? 'outgoing' : 'incoming'"
          >
            <div class="bubble" v-html="formatMessage(message.text)"></div>
            <div class="meta">
              <span class="time">{{ formatTime(message.createdAt) }}</span>
              <span class="author">
                {{ message.author === 'me' ? 'Вы' : activeChat.name }}
              </span>
            </div>
          </div>
        </transition-group>
      </div>

      <MessageInput @send="handleSend" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useChatStore } from '../stores/chatStore';
import MessageInput from './MessageInput.vue';

const chatStore = useChatStore();
const { activeChat, activeMessages } = storeToRefs(chatStore);

const messagesEl = ref<HTMLElement | null>(null);

const messages = computed(() => activeMessages.value);

const scrollToBottom = async () => {
  await nextTick();
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
  }
};

watch(
  () => activeChat.value?.id,
  () => {
    scrollToBottom();
  }
);

watch(
  messages,
  () => {
    scrollToBottom();
  },
  { deep: true }
);

onMounted(() => {
  scrollToBottom();
});

const handleSend = (text: string) => {
  chatStore.sendMessage(text);
};

const initials = (name: string): string => {
  const parts = name.split(' ');
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return (first + second).toUpperCase();
};

const formatTime = (iso: string): string => {
  const date = new Date(iso);
  return date.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatMessage = (text: string): string => {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  return html.replace(/\n/g, '<br />');
};
</script>

<style scoped lang="scss">
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.empty-state {
  margin: auto;
  text-align: center;
  color: $color-text-muted;

  h2 {
    margin-bottom: 4px;
    font-weight: 500;
  }

  p {
    margin: 0;
    font-size: 13px;
  }
}

.chat-header {
  height: $header-height;
  padding: 10px 16px;
  border-bottom: 1px solid $color-border;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(15, 23, 42, 0.98);
  backdrop-filter: blur(16px);
}

.left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  position: relative;
}

.avatar-circle {
  width: 40px;
  height: 40px;
  border-radius: 999px;
  background: radial-gradient(circle at 0 0, #1d4ed8, #0f172a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
}

.status-dot {
  position: absolute;
  bottom: -1px;
  right: -1px;
  width: 11px;
  height: 11px;
  border-radius: 999px;
  border: 2px solid rgba(15, 23, 42, 0.98);

  &.online {
    background: $color-success;
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.9);
  }

  &.offline {
    background: $color-danger;
    opacity: 0.8;
  }
}

.info .name {
  font-size: 15px;
  font-weight: 500;
}

.status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: $color-text-muted;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 999px;

  &.online {
    background: $color-success;
  }

  &.offline {
    background: $color-danger;
  }
}

.messages {
  flex: 1;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: radial-gradient(circle at top left, #020617 0, #020617 40%, #020617 100%);
}

.message-row {
  max-width: 70%;
  display: flex;
  flex-direction: column;
  gap: 4px;

  &.outgoing {
    margin-left: auto;
    align-items: flex-end;
  }

  &.incoming {
    margin-right: auto;
    align-items: flex-start;
  }
}

.bubble {
  padding: 8px 11px;
  border-radius: 16px;
  font-size: 13px;
  line-height: 1.4;
  background: rgba(31, 41, 55, 0.95);

  .message-row.outgoing & {
    background: linear-gradient(135deg, $color-accent, #6366f1);
    color: white;
  }
}

.outgoing .bubble {
  background: linear-gradient(135deg, $color-accent, #6366f1);
  color: white;
}

.incoming .bubble {
  background: rgba(31, 41, 55, 0.95);
}

.meta {
  font-size: 10px;
  color: $color-text-muted;
  display: flex;
  gap: 6px;
}

.message-fade-enter-active,
.message-fade-leave-active {
  transition: all 0.18s ease;
}

.message-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.message-fade-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .messages {
    padding-inline: 10px;
  }
}
</style>

