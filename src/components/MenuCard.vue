<template>
  <div
    class="menu-card"
    role="button"
    tabindex="0"
    :style="{ '--module-color': `var(--ion-color-${item.color}, ${item.color})` }"
    @click="$emit('click')"
    @keydown.enter.prevent="$emit('click')"
    @keydown.space.prevent="$emit('click')"
  >
    <div class="icon-shell"><ion-icon :icon="item.icon" /></div>
    <div class="card-copy">
      <span>{{ item.nombre }}</span>
      <small>{{ item.descripcion || 'Abrir módulo' }}</small>
    </div>
    <ion-icon class="arrow-icon" :icon="arrowForwardOutline" />
  </div>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue';
import { arrowForwardOutline } from 'ionicons/icons';

defineEmits<{ (event: 'click'): void }>();

defineProps({
  item: {
    type: Object,
    required: true,
  },
});
</script>

<style scoped>
.menu-card {
  display: flex;
  position: relative;
  align-items: center;
  min-height: 148px;
  aspect-ratio: auto;
  flex-direction: row;
  justify-content: flex-start;
  gap: 16px;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-top: 1px solid #e2e8f0 !important;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease;
}

.menu-card:hover {
  transform: translateY(-4px);
  border-color: #cbd5e1;
  box-shadow: 0 14px 28px -7px rgba(15, 23, 42, 0.12);
}
.menu-card:focus-visible {
  outline: 3px solid #93c5fd;
  outline-offset: 3px;
}
.icon-shell {
  display: grid;
  place-items: center;
  flex: 0 0 56px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  color: var(--module-color);
  background: color-mix(in srgb, var(--module-color) 11%, white);
}
.menu-card .icon-shell ion-icon {
  margin: 0;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: inherit !important;
  font-size: 26px;
}
.card-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}
.card-copy span {
  color: #1e293b;
  font-size: 17px;
  font-weight: 700;
}
.card-copy small {
  color: #64748b;
  font-size: 12px;
  line-height: 1.45;
}
.menu-card .arrow-icon {
  margin: 0;
  padding: 0;
  background: transparent;
  color: #94a3b8;
  font-size: 17px;
}

@media (max-width: 600px) {
  .menu-card {
    min-height: 132px;
    padding: 16px;
    gap: 12px;
  }
  .icon-shell {
    flex-basis: 48px;
    width: 48px;
    height: 48px;
  }
  .card-copy span {
    font-size: 15px;
  }
  .card-copy small {
    font-size: 11px;
  }
}
</style>
