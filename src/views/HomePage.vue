<template>
  <ion-page>
    <ion-header :translucent="true">

      <ion-toolbar>
        <ion-title>Sistema</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="dashboard">
        <menuCard  v-for="value in menuItems"
         :key="value.nombre" 
         :item="value"
         @click="abrirPagina(value.ruta)"
          />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { ref } from 'vue';
import menuCard from '@/components/MenuCard.vue'
import { menuItems } from '@/data/menu';
import { useRouter } from 'vue-router';

const router = useRouter();
const abrirPagina = (valor:string)=>{
  console.log('abrirPagina',valor);
  router.push(valor);
};

</script>
<style scoped>
.dashboard {
  
  display:grid; 
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
</style>