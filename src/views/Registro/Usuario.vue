<template>
  <ion-page>
    <ion-header :translucent="true"><ion-toolbar><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons><ion-title>Usuarios</ion-title></ion-toolbar></ion-header>
    <ion-content :fullscreen="true" class="ion-padding">
      <ion-card><ion-card-header><ion-card-title>Registrar usuario</ion-card-title></ion-card-header><ion-card-content>
        <ion-input v-model="nombre" label="Nombre completo" label-placement="stacked" placeholder="Nombre del usuario" />
        <ion-input v-model="correo" type="email" label="Correo electrónico" label-placement="stacked" placeholder="usuario@correo.com" />
        <ion-button expand="block" class="ion-margin-top" @click="agregar">Añadir Usuario</ion-button>
      </ion-card-content></ion-card>
      <ion-list v-if="usuarios.length"><ion-item v-for="usuario in usuarios" :key="usuario.id"><ion-label><h2>{{ usuario.nombre }}</h2><p>{{ usuario.correo }}</p></ion-label><ion-button slot="end" color="danger" fill="clear" :aria-label="`Eliminar ${usuario.nombre}`" @click="eliminar(usuario.id)"><ion-icon :icon="trashOutline" /></ion-button></ion-item></ion-list>
      <ion-card v-else><ion-card-content>Aún no hay usuarios registrados.</ion-card-content></ion-card>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
interface Usuario { id: number; nombre: string; correo: string }
const nombre = ref(''); const correo = ref(''); const usuarios = ref<Usuario[]>([]); let siguienteId = 1
function agregar(): void { const n = nombre.value.trim(); const c = correo.value.trim(); if (!n || !c || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return; usuarios.value.push({ id: siguienteId++, nombre: n, correo: c }); nombre.value = ''; correo.value = '' }
function eliminar(id: number): void { usuarios.value = usuarios.value.filter((usuario) => usuario.id !== id) }
</script>
