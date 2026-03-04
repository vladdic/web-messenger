<template>
  <div class="app-root">
    <aside class="app-sidebar">
      <header class="sidebar-header">
        <div class="sidebar-title">
          <span class="dot"></span>
          <span>Web Messenger</span>
        </div>
        <div class="sidebar-subtitle">Тестовое задание · Vue 3</div>
      </header>

      <div class="sidebar-chats scroll-y">
        <ChatList />
      </div>
    </aside>

    <main class="app-main">
      <ChatWindow />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useChatStore } from '../stores/chatStore';
import ChatList from './ChatList.vue';
import ChatWindow from './ChatWindow.vue';

const chatStore = useChatStore();

onMounted(() => {
  chatStore.init();
});
</script>

<style scoped lang="scss">
.sidebar-header {
  padding: 16px 18px 10px;
  border-bottom: 1px solid $color-border;
}

.sidebar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
}

.sidebar-title .dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, $color-accent, $color-success);
  box-shadow: 0 0 10px rgba(34, 197, 94, 0.8);
}

.sidebar-subtitle {
  margin-top: 4px;
  font-size: 12px;
  color: $color-text-muted;
}

.sidebar-chats {
  flex: 1;
}
</style>

