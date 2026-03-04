<template>
  <div class="chat-list">
    <div
      v-for="chat in chats"
      :key="chat.id"
      class="chat-item"
      :class="{ active: chat.id === activeChatId }"
      @click="handleSelect(chat.id)"
    >
      <div class="avatar">
        <div class="avatar-circle">
          <span>{{ initials(chat.name) }}</span>
        </div>
        <span
          class="status-dot"
          :class="chat.online ? 'online' : 'offline'"
        ></span>
      </div>

      <div class="content">
        <div class="row-top">
          <span class="name">{{ chat.name }}</span>
          <span v-if="chat.lastMessageTime" class="time">
            {{ formatTime(chat.lastMessageTime) }}
          </span>
        </div>
        <div class="row-bottom">
          <span class="preview">
            {{ chat.lastMessagePreview }}
          </span>
          <span v-if="chat.unreadCount > 0" class="badge">
            {{ chat.unreadCount }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useChatStore } from '../stores/chatStore';

const chatStore = useChatStore();
const { chats, activeChatId } = storeToRefs(chatStore);

const handleSelect = (id: number) => {
  chatStore.selectChat(id);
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
</script>

<style scoped lang="scss">
.chat-list {
  padding: 8px 6px 8px 8px;
}

.chat-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.05s ease;

  &:hover {
    background: rgba(31, 41, 55, 0.9);
  }

  &.active {
    background: $color-accent-soft;
    border: 1px solid rgba(59, 130, 246, 0.6);
  }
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
  border: 2px solid $color-bg-light;

  &.online {
    background: $color-success;
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.9);
  }

  &.offline {
    background: $color-danger;
    opacity: 0.8;
  }
}

.content {
  flex: 1;
  min-width: 0;
}

.row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2px;
}

.name {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.time {
  font-size: 11px;
  color: $color-text-muted;
}

.row-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.preview {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: $color-text-muted;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.badge {
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: $color-accent;
  color: white;
  font-size: 10px;
  text-align: center;
}
</style>

