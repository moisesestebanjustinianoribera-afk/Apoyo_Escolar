<template>
  <ion-page>
    <ion-header :translucent="true"><ion-toolbar><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons><ion-title>Libros</ion-title></ion-toolbar></ion-header>
    <ion-content :fullscreen="true" class="ion-padding">
      <ion-card><ion-card-header><ion-card-title>Registrar libro</ion-card-title></ion-card-header><ion-card-content>
        <ion-input v-model="titulo" label="Título" label-placement="stacked" placeholder="Título del libro" />
        <ion-input v-model="autor" label="Autor" label-placement="stacked" placeholder="Nombre del autor" />
        <ion-button expand="block" class="ion-margin-top" @click="agregar">Añadir Libro</ion-button>
      </ion-card-content></ion-card>
      <ion-list v-if="libros.length"><ion-item v-for="libro in libros" :key="libro.id"><ion-label><h2>{{ libro.titulo }}</h2><p>Autor: {{ libro.autor }}</p></ion-label><ion-button slot="end" color="danger" fill="clear" :aria-label="`Eliminar ${libro.titulo}`" @click="eliminar(libro.id)"><ion-icon :icon="trashOutline" /></ion-button></ion-item></ion-list>
      <ion-card v-else><ion-card-content>Aún no hay libros registrados.</ion-card-content></ion-card>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
interface Libro { id: number; titulo: string; autor: string }
const titulo = ref(''); const autor = ref(''); const libros = ref<Libro[]>([]); let siguienteId = 1
function agregar(): void { const t = titulo.value.trim(); const a = autor.value.trim(); if (!t || !a) return; libros.value.push({ id: siguienteId++, titulo: t, autor: a }); titulo.value = ''; autor.value = '' }
function eliminar(id: number): void { libros.value = libros.value.filter((libro) => libro.id !== id) }
</script>
