import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import ChatLayout from '../components/ChatLayout.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: ChatLayout
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;

