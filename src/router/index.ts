import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import HomePage from '../views/HomePage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/estudiantes',
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
  },
  {
    path: '/estudiantes',
    name: 'Estudiantes',
    component: () => import('../views/Registro/Estudiante.vue'),
  },
    {
    path: '/usuarios',
    name: 'Usuarios',
    component: () => import('../views/Registro/Usuario.vue'),
  },
  {
    path: '/escuela',
    name: 'Escuela',
    component: () => import('../views/Registro/Escuela.vue'),
  },
   {
    path: '/libro',
    name: 'Libro',
    component: () => import('../views/Registro/Libro.vue'),
  },
 
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
