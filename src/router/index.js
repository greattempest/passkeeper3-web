import { createMemoryHistory, createRouter } from 'vue-router'

import login from '@/components/LoginPage.vue'
import home from '@/components/HomePage.vue'

const routes = [
  { path: '/', component: login },
  { path: '/login', name: 'login', component: login },
  { path: '/home', name: 'home', component: home },
]

const router = createRouter({
  history: createMemoryHistory(),
  routes,
})

export default router