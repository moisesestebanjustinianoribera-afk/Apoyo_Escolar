<template>
  <ion-page>
    <ion-header :translucent="true"><ion-toolbar><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons><ion-title>Estudiantes</ion-title></ion-toolbar></ion-header>
    <ion-content :fullscreen="true" class="ion-padding">
      <ion-card><ion-card-header><ion-card-title>Registrar estudiante</ion-card-title></ion-card-header><ion-card-content>
        <ion-input v-model="nombre" label="Nombre completo" label-placement="stacked" placeholder="Nombre del estudiante" />
        <ion-input v-model="curso" label="Curso o grado" label-placement="stacked" placeholder="Curso o grado" />
        <ion-button expand="block" class="ion-margin-top" @click="agregar">Añadir Estudiante</ion-button>
      </ion-card-content></ion-card>
      <ion-list v-if="estudiantes.length"><ion-item v-for="estudiante in estudiantes" :key="estudiante.id"><ion-label><h2>{{ estudiante.nombre }}</h2><p>{{ estudiante.curso }}</p></ion-label><ion-button slot="end" color="danger" fill="clear" :aria-label="`Eliminar ${estudiante.nombre}`" @click="eliminar(estudiante.id)"><ion-icon :icon="trashOutline" /></ion-button></ion-item></ion-list>
      <ion-card v-else><ion-card-content>Aún no hay estudiantes registrados.</ion-card-content></ion-card>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
interface Estudiante { id: number; nombre: string; curso: string }
const nombre = ref(''); const curso = ref(''); const estudiantes = ref<Estudiante[]>([]); let siguienteId = 1
function agregar(): void { const n = nombre.value.trim(); const c = curso.value.trim(); if (!n || !c) return; estudiantes.value.push({ id: siguienteId++, nombre: n, curso: c }); nombre.value = ''; curso.value = '' }
function eliminar(id: number): void { estudiantes.value = estudiantes.value.filter((estudiante) => estudiante.id !== id) }
</script>
