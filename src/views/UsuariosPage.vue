<template>
  <ion-page
    ><ion-header
      ><ion-toolbar color="primary"
        ><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons
        ><ion-title>Usuarios del sistema</ion-title></ion-toolbar
      ></ion-header
    ><ion-content class="page-bg"
      ><main class="wrap">
        <header class="intro">
          <div class="hero-icon"><ion-icon :icon="peopleOutline" /></div>
          <div>
            <p class="eyebrow">{{ escuela.nombre }} · PLANTEL INSTITUCIONAL</p>
            <h1>Usuarios</h1>
            <p>Personal y accesos del sistema educativo.</p>
          </div>
        </header>
        <section class="controls">
          <ion-item
            ><ion-select v-model="rolFiltro" label="Filtrar por rol" label-placement="stacked" interface="popover"
              ><ion-select-option value="Todos">Todos los roles</ion-select-option
              ><ion-select-option v-for="rol in roles" :key="rol" :value="rol">{{ rol }}</ion-select-option></ion-select
            ></ion-item
          ><ion-searchbar v-model="buscar" placeholder="Buscar usuario o correo" :debounce="100" /><ion-button
            @click="abrirNuevo"
            ><ion-icon slot="start" :icon="personAddOutline" />Añadir usuario</ion-button
          >
        </section>
        <section class="user-grid">
          <ion-card v-for="u in filtrados" :key="u.id" class="user-card"
            ><ion-card-content
              ><div class="user-head">
                <div class="avatar">{{ iniciales(u.nombre) }}</div>
                <div class="user-info">
                  <h2>{{ u.nombre }}</h2>
                  <p>{{ u.correo }}</p>
                </div>
                <ion-badge :color="rolColor(u.rol)">{{ u.rol }}</ion-badge>
              </div>
              <div v-if="u.rol === 'Profesor'" class="subject">
                <ion-icon :icon="bookOutline" />Materia asignada: <b>{{ u.materia || 'Sin asignar' }}</b>
              </div>
              <div class="user-bottom">
                <span
                  ><ion-badge :color="u.activo ? 'success' : 'medium'">{{
                    u.activo ? 'Activo' : 'Inactivo'
                  }}</ion-badge></span
                ><ion-button
                  size="small"
                  :color="u.activo ? 'warning' : 'success'"
                  fill="outline"
                  @click="u.activo = !u.activo"
                  ><ion-icon slot="start" :icon="u.activo ? pauseCircleOutline : playCircleOutline" />{{
                    u.activo ? 'Desactivar' : 'Activar'
                  }}</ion-button
                >
              </div></ion-card-content
            ></ion-card
          ><ion-card v-if="!filtrados.length" class="empty"
            ><ion-card-content>No hay usuarios que coincidan con el filtro.</ion-card-content></ion-card
          >
        </section>
        <div class="footnote">
          <ion-icon :icon="shieldCheckmarkOutline" /> Los cambios de estado se reflejan inmediatamente en el directorio.
        </div>
      </main>
      <ion-modal :is-open="modalAbierto" @didDismiss="cerrar"
        ><ion-header
          ><ion-toolbar color="primary"
            ><ion-title>Registrar usuario</ion-title
            ><ion-buttons slot="end"><ion-button @click="cerrar">Cerrar</ion-button></ion-buttons></ion-toolbar
          ></ion-header
        ><ion-content class="ion-padding modal-bg"
          ><p class="lead">Añade un docente o integrante del personal institucional.</p>
          <ion-item
            ><ion-input
              v-model="form.nombre"
              label="Nombre completo"
              label-placement="stacked"
              placeholder="Apellidos y nombres" /></ion-item
          ><ion-item
            ><ion-input
              v-model="form.correo"
              type="email"
              label="Correo institucional"
              label-placement="stacked"
              placeholder="nombre@juanpabloii.edu.bo" /></ion-item
          ><ion-item
            ><ion-select v-model="form.rol" label="Rol" label-placement="stacked"
              ><ion-select-option v-for="rol in roles" :key="rol" :value="rol">{{ rol }}</ion-select-option></ion-select
            ></ion-item
          ><ion-item v-if="form.rol === 'Profesor'"
            ><ion-select v-model="form.materia" label="Materia asignada" label-placement="stacked"
              ><ion-select-option v-for="m in materias" :key="m" :value="m">{{ m }}</ion-select-option></ion-select
            ></ion-item
          >
          <p v-if="error" class="error">{{ error }}</p>
          <ion-button expand="block" class="save" @click="guardar"
            ><ion-icon slot="start" :icon="checkmarkCircleOutline" />Registrar usuario</ion-button
          ></ion-content
        ></ion-modal
      >
    </ion-content></ion-page
  >
</template>
<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  bookOutline,
  checkmarkCircleOutline,
  pauseCircleOutline,
  peopleOutline,
  personAddOutline,
  playCircleOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { escuela, materias, siguienteId, usuarios, type RolUsuario } from '@/data/escuelaData';
const roles: RolUsuario[] = ['Director', 'Profesor', 'Secretario', 'Administrador'];
const rolFiltro = ref('Todos'),
  buscar = ref(''),
  modalAbierto = ref(false),
  error = ref('');
const filtrados = computed(() =>
  usuarios.filter(
    (u) =>
      (rolFiltro.value === 'Todos' || u.rol === rolFiltro.value) &&
      `${u.nombre} ${u.correo} ${u.rol}`.toLowerCase().includes(buscar.value.trim().toLowerCase()),
  ),
);
const form = reactive({ nombre: '', correo: '', rol: 'Profesor' as RolUsuario, materia: materias[0] });
function iniciales(nombre: string) {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();
}
function rolColor(rol: RolUsuario) {
  return rol === 'Director'
    ? 'tertiary'
    : rol === 'Profesor'
      ? 'primary'
      : rol === 'Administrador'
        ? 'warning'
        : 'secondary';
}
function abrirNuevo() {
  form.nombre = '';
  form.correo = '';
  form.rol = 'Profesor';
  form.materia = materias[0];
  error.value = '';
  modalAbierto.value = true;
}
function cerrar() {
  modalAbierto.value = false;
}
function guardar() {
  if (!form.nombre.trim() || !form.correo.trim()) {
    error.value = 'Completa nombre y correo institucional.';
    return;
  }
  if (usuarios.some((u) => u.correo.toLowerCase() === form.correo.trim().toLowerCase())) {
    error.value = 'Ese correo ya está registrado.';
    return;
  }
  usuarios.unshift({
    id: siguienteId(usuarios),
    nombre: form.nombre.trim(),
    correo: form.correo.trim(),
    rol: form.rol,
    materia: form.rol === 'Profesor' ? form.materia : '',
    activo: true,
  });
  cerrar();
}
</script>

<style scoped>
.page-bg {
  --background: #f4f6f9;
}
.wrap {
  max-width: 1240px;
}
.intro h1 {
  color: #1e293b;
}
.intro p:last-child {
  color: #64748b;
}
.hero-icon {
  background: #dbeafe;
  color: #1e3a8a;
}
.controls {
  gap: 12px;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 8px 22px -12px rgba(15, 23, 42, 0.16);
}
.controls ion-item,
.controls ion-searchbar {
  --background: #f8fafc;
  --border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.controls ion-searchbar {
  border: 0;
}
.controls ion-button,
.user-bottom ion-button {
  --border-radius: 10px;
  --box-shadow: none;
  font-weight: 650;
}
.user-card {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 10px 25px -15px rgba(15, 23, 42, 0.2);
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;
}
.user-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 16px 30px -18px rgba(15, 23, 42, 0.28);
}
.avatar {
  background: #dbeafe;
  color: #1e3a8a;
}
.user-info h2 {
  color: #1e293b;
}
.user-info p,
.subject {
  color: #64748b;
}
.subject {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.user-head ion-badge,
.user-bottom ion-badge {
  border-radius: 999px;
  font-weight: 650;
}
.user-bottom ion-badge[color='success'] {
  --background: #d1fae5;
  --color: #047857;
}
.user-bottom ion-badge[color='medium'] {
  --background: #e2e8f0;
  --color: #475569;
}
.user-head ion-badge[color='primary'] {
  --background: #dbeafe;
  --color: #1e40af;
}
.user-head ion-badge[color='tertiary'] {
  --background: #e0e7ff;
  --color: #4338ca;
}
.user-head ion-badge[color='secondary'] {
  --background: #dbeafe;
  --color: #1e40af;
}
.user-head ion-badge[color='warning'] {
  --background: #fef3c7;
  --color: #92400e;
}
.modal-bg ion-item {
  --border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.modal-bg ion-button {
  --border-radius: 10px;
  --box-shadow: none;
}
</style>
