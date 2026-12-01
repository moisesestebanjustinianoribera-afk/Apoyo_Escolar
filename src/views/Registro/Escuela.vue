<template>
  <ion-page>
    <ion-header :translucent="true"><ion-toolbar><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons><ion-title>Escuelas</ion-title></ion-toolbar></ion-header>
    <ion-content :fullscreen="true" class="ion-padding">
      <ion-card><ion-card-header><ion-card-title>Registrar escuela</ion-card-title></ion-card-header><ion-card-content>
        <ion-input v-model="nombre" label="Nombre de la escuela" label-placement="stacked" placeholder="Nombre de la escuela" />
        <ion-input v-model="direccion" label="Dirección" label-placement="stacked" placeholder="Dirección de la escuela" />
        <ion-button expand="block" class="ion-margin-top" @click="agregar">Añadir Escuela</ion-button>
      </ion-card-content></ion-card>
      <ion-list v-if="escuelas.length"><ion-item v-for="escuela in escuelas" :key="escuela.id"><ion-label><h2>{{ escuela.nombre }}</h2><p>{{ escuela.direccion }}</p></ion-label><ion-button slot="end" color="danger" fill="clear" :aria-label="`Eliminar ${escuela.nombre}`" @click="eliminar(escuela.id)"><ion-icon :icon="trashOutline" /></ion-button></ion-item></ion-list>
      <ion-card v-else><ion-card-content>Aún no hay escuelas registradas.</ion-card-content></ion-card>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { IonBackButton, IonButton, IonButtons, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonIcon, IonInput, IonItem, IonLabel, IonList, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { trashOutline } from 'ionicons/icons'
interface Escuela { id: number; nombre: string; direccion: string }
const nombre = ref(''); const direccion = ref(''); const escuelas = ref<Escuela[]>([]); let siguienteId = 1
function agregar(): void { const n = nombre.value.trim(); const d = direccion.value.trim(); if (!n || !d) return; escuelas.value.push({ id: siguienteId++, nombre: n, direccion: d }); nombre.value = ''; direccion.value = '' }
function eliminar(id: number): void { escuelas.value = escuelas.value.filter((escuela) => escuela.id !== id) }
</script>
