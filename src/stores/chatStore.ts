import { defineStore } from 'pinia';

export type MessageAuthor = 'me' | 'them';

export interface Message {
  id: string;
  chatId: number;
  author: MessageAuthor;
  text: string;
  createdAt: string;
}

export interface Chat {
  id: number;
  name: string;
  online: boolean;
  lastMessagePreview: string;
  lastMessageTime: string | null;
  messages: Message[];
  unreadCount: number;
}

interface ChatState {
  chats: Chat[];
  activeChatId: number | null;
  isInitialized: boolean;
}

const STORAGE_KEY = 'web-messenger-state';

interface PersistedState {
  chats: Chat[];
  activeChatId: number | null;
}

export const useChatStore = defineStore('chat', {
  state: (): ChatState => ({
    chats: [],
    activeChatId: null,
    isInitialized: false
  }),

  getters: {
    activeChat(state): Chat | null {
      return state.chats.find((c) => c.id === state.activeChatId) ?? null;
    },
    activeMessages(): Message[] {
      return this.activeChat?.messages ?? [];
    }
  },

  actions: {
    loadFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as PersistedState;
        this.chats = parsed.chats ?? [];
        this.activeChatId = parsed.activeChatId ?? null;
      } catch {
      }
    },

    saveToStorage() {
      const payload: PersistedState = {
        chats: this.chats,
        activeChatId: this.activeChatId
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
      }
    },

    async init() {
      if (this.isInitialized) return;

      this.loadFromStorage();

      if (this.chats.length === 0) {
        await this.fetchInitialChats();
      }

      if (!this.activeChatId && this.chats[0]) {
        this.activeChatId = this.chats[0].id;
      }

      this.isInitialized = true;
      this.saveToStorage();
    },

    async fetchInitialChats() {
      try {
        const res = await fetch('https://jsonplaceholder.typicode.com/users');
        const users = (await res.json()) as Array<{ id: number; name: string }>;
        const subset = users.slice(0, 5);

        this.chats = subset.map((u) => ({
          id: u.id,
          name: u.name,
          online: Math.random() < 0.7,
          lastMessagePreview: 'Нет сообщений',
          lastMessageTime: null,
          messages: [],
          unreadCount: 0
        }));
      } catch {
        this.chats = [
          { id: 1, name: 'Alice', online: true, lastMessagePreview: 'Привет!', lastMessageTime: null, messages: [], unreadCount: 0 },
          { id: 2, name: 'Bob', online: false, lastMessagePreview: 'Как дела?', lastMessageTime: null, messages: [], unreadCount: 0 },
          { id: 3, name: 'Charlie', online: true, lastMessagePreview: 'Важное сообщение', lastMessageTime: null, messages: [], unreadCount: 0 }
        ];
      }
    },

    selectChat(chatId: number) {
      if (this.activeChatId === chatId) {
        this.toggleRandomStatus(chatId);
        return;
      }

      this.activeChatId = chatId;
      this.toggleRandomStatus(chatId);

      const chat = this.chats.find((c) => c.id === chatId);
      if (chat) {
        chat.unreadCount = 0;
        if (chat.messages.length === 0) {
          this.generateMockHistory(chat);
        }
      }

      this.saveToStorage();
    },

    toggleRandomStatus(chatId: number) {
      const chat = this.chats.find((c) => c.id === chatId);
      if (!chat) return;
      if (Math.random() < 0.7) {
        chat.online = !chat.online;
      }
    },

    generateMockHistory(chat: Chat) {
      const templatesMe = [
        'Привет! Как дела?',
        'Есть минутка поговорить?',
        'Отправляю тестовое сообщение.',
        'Расскажи, как у тебя проходит день?',
        'Проверяю, как работает мессенджер 🙂'
      ];
      const templatesThem = [
        'Все отлично, спасибо!',
        'Да, конечно, слушаю.',
        'Интересно, продолжай.',
        'Позже отвечу подробнее.',
        'Звучит здорово!'
      ];

      const now = Date.now();
      const count = 20 + Math.floor(Math.random() * 10);
      const messages: Message[] = [];

      for (let i = count - 1; i >= 0; i--) {
        const author: MessageAuthor = Math.random() < 0.5 ? 'me' : 'them';
        const text =
          author === 'me'
            ? templatesMe[Math.floor(Math.random() * templatesMe.length)]
            : templatesThem[Math.floor(Math.random() * templatesThem.length)];

        const createdAt = new Date(now - i * 5 * 60 * 1000).toISOString();

        messages.push({
          id: `${chat.id}-${createdAt}-${author}-${i}`,
          chatId: chat.id,
          author,
          text,
          createdAt
        });
      }

      chat.messages = messages;

      const last = messages[messages.length - 1];
      chat.lastMessagePreview = last.text;
      chat.lastMessageTime = last.createdAt;
    },

    sendMessage(text: string) {
      const trimmed = text.trim();
      if (!trimmed) return;
      const chat = this.activeChat;
      if (!chat) return;

      const createdAt = new Date().toISOString();
      const message: Message = {
        id: `${chat.id}-${createdAt}-me`,
        chatId: chat.id,
        author: 'me',
        text: trimmed,
        createdAt
      };

      chat.messages.push(message);
      chat.lastMessagePreview = trimmed;
      chat.lastMessageTime = createdAt;

      this.saveToStorage();

      const chatIdSnapshot = chat.id;
      const delay = 1000 + Math.random() * 1000;

      setTimeout(() => {
        this.addAutoReply(chatIdSnapshot);
      }, delay);
    },

    addAutoReply(chatId: number) {
      const chat = this.chats.find((c) => c.id === chatId);
      if (!chat) return;

      const createdAt = new Date().toISOString();
      const text = 'Спасибо за сообщение!)';

      const message: Message = {
        id: `${chat.id}-${createdAt}-them`,
        chatId: chat.id,
        author: 'them',
        text,
        createdAt
      };

      chat.messages.push(message);
      chat.lastMessagePreview = text;
      chat.lastMessageTime = createdAt;

      if (this.activeChatId !== chatId) {
        chat.unreadCount += 1;
      }

      this.saveToStorage();
    }
  }
});

