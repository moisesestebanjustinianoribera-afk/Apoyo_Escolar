<template>
  <div
    class="menu-card"
    :style="{ borderTop: `5px solid var(--ion-color-${item.color}, ${item.color})` }"
  >
    <ion-icon
      :icon="item.icon"
      :style="{ color: `var(--ion-color-${item.color}, ${item.color})` }"
    ></ion-icon>
    <span>{{ item.nombre }}</span>
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';

defineProps({
  item: {
    type: Object,
    required: true,
  },
});
</script>

<style scoped>
.menu-card {
  aspect-ratio: 1;
  background-color: azure;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: transform 0.2s;
}

.menu-card ion-icon {
  font-size: 48px;
  margin-bottom: 8px;
  font-weight: bold;
  border-radius: 50%;
  padding: 12px;
  background-color: rgba(0, 0, 0, 0.05);
}

.menu-card span {
  font-size: 16px;
  font-weight: bold;
  text-align: center;
}
</style>
