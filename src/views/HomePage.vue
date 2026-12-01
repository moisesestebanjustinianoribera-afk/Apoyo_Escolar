<template>
  <ion-page>
    <ion-header
      ><ion-toolbar color="primary"><ion-title>Panel institucional</ion-title></ion-toolbar></ion-header
    >
    <ion-content class="home-content">
      <main class="home-wrap">
        <section class="welcome">
          <div class="welcome-top">
            <div class="welcome-icon"><ion-icon :icon="schoolOutline" /></div>
            <div class="welcome-copy">
              <p class="eyebrow">PLATAFORMA DE GESTIÓN EDUCATIVA · GESTIÓN {{ escuela.gestion }}</p>
              <h1>{{ escuela.nombre }}</h1>
              <p>{{ escuela.ubicacion }}</p>
            </div>
          </div>
          <div class="banner-stats">
            <div>
              <span>Total estudiantes</span><strong>{{ estudiantes.length }}</strong>
            </div>
            <div>
              <span>Aprobados</span><strong>{{ aprobados }}</strong>
            </div>
            <div class="banner-result-fail">
              <span>Reprobados</span><strong>{{ reprobados }}</strong>
            </div>
            <div class="banner-note">Tu espacio de trabajo académico, en un solo lugar.</div>
          </div>
        </section>
        <div class="section-title">
          <h2>Módulos del sistema</h2>
          <p>Selecciona un módulo para continuar.</p>
        </div>
        <div class="dashboard">
          <menuCard v-for="value in menuItems" :key="value.nombre" :item="value" @click="abrirPagina(value.ruta)" />
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
import { schoolOutline } from 'ionicons/icons';
import menuCard from '@/components/MenuCard.vue';
import { menuItems } from '@/data/menu';
import { useRouter } from 'vue-router';
import { estudiantes, escuela, promedioAnual } from '@/data/escuelaData';

const router = useRouter();
const aprobados = computed(() => estudiantes.filter((estudiante) => promedioAnual(estudiante) >= 51).length);
const reprobados = computed(() => estudiantes.length - aprobados.value);
const abrirPagina = (valor: string) => router.push(valor);
</script>

<style scoped>
.home-content {
  --background: #f4f6f9;
}
.home-wrap {
  max-width: 1240px;
  padding: clamp(20px, 4vw, 46px);
}
.welcome {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 25px;
  min-height: 250px;
  padding: clamp(24px, 4vw, 42px);
  overflow: hidden;
  border: 0;
  border-radius: 22px;
  background:
    radial-gradient(circle at 88% 20%, rgba(59, 130, 246, 0.35), transparent 28%),
    linear-gradient(122deg, #0f172a 0%, #1e3a8a 52%, #2563eb 100%);
  box-shadow: 0 18px 40px -18px rgba(30, 58, 138, 0.55);
  color: #fff;
}
.welcome-top {
  display: flex;
  align-items: center;
  gap: 18px;
}
.welcome-icon {
  background: rgba(255, 255, 255, 0.13);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.17);
}
.welcome-copy .eyebrow {
  color: #bfdbfe;
}
.welcome h1 {
  color: white;
}
.welcome p:last-child {
  color: #dbeafe;
}
.banner-stats {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}
.banner-stats > div:not(.banner-note) {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 130px;
  padding-right: 22px;
  border-right: 1px solid rgba(255, 255, 255, 0.22);
}
.banner-stats span {
  color: #bfdbfe;
  font-size: 11px;
}
.banner-stats strong {
  color: #fff;
  font-size: 22px;
}
.banner-result-fail strong {
  color: #fecaca;
}
.banner-note {
  margin-left: auto;
  color: #dbeafe;
  font-size: 12px;
}
.quick-stats {
  display: none;
}
.section-title h2 {
  color: #1e293b;
}
.section-title p {
  color: #64748b;
}
.dashboard {
  gap: 18px;
}
.dashboard :deep(.menu-card) {
  aspect-ratio: auto;
  min-height: 148px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
}
@media (max-width: 760px) {
  .dashboard {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .welcome {
    min-height: 0;
  }
  .banner-note {
    max-width: 180px;
    text-align: right;
  }
}
@media (max-width: 520px) {
  .home-wrap {
    padding: 16px 12px;
  }
  .welcome {
    gap: 19px;
    padding: 22px 18px;
    border-radius: 18px;
  }
  .welcome-top {
    align-items: flex-start;
    gap: 12px;
  }
  .welcome-copy .eyebrow {
    line-height: 1.5;
  }
  .banner-stats {
    gap: 10px;
  }
  .banner-stats > div:not(.banner-note) {
    min-width: 0;
    padding-right: 12px;
  }
  .banner-stats strong {
    font-size: 19px;
  }
  .banner-note {
    font-size: 10px;
  }
  .dashboard {
    grid-template-columns: 1fr;
    gap: 11px;
  }
}
</style>
