<template>
  <ion-page>
    <ion-header
      ><ion-toolbar color="primary"
        ><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons
        ><ion-title>Unidad Educativa</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="page-bg"
      ><main class="workspace">
        <header class="page-heading">
          <div class="heading-icon"><ion-icon :icon="schoolOutline" /></div>
          <div>
            <p class="eyebrow">PANEL INSTITUCIONAL · GESTIÓN {{ escuela.gestion }}</p>
            <h1>{{ escuela.nombre }}</h1>
            <p>{{ escuela.ubicacion }}</p>
          </div>
        </header>

        <section class="stat-grid">
          <ion-card class="stat-card"
            ><ion-card-content
              ><div class="stat-icon blue"><ion-icon :icon="peopleOutline" /></div>
              <div>
                <span>Estudiantes matriculados</span><strong>{{ estudiantes.length }}</strong>
              </div></ion-card-content
            ></ion-card
          ><ion-card class="stat-card"
            ><ion-card-content
              ><div class="stat-icon green"><ion-icon :icon="personOutline" /></div>
              <div>
                <span>Docentes activos</span><strong>{{ docentesActivos }}</strong>
              </div></ion-card-content
            ></ion-card
          ><ion-card class="stat-card"
            ><ion-card-content
              ><div class="stat-icon violet"><ion-icon :icon="bookOutline" /></div>
              <div>
                <span>Cursos activos</span><strong>{{ cursos.length }}</strong>
              </div></ion-card-content
            ></ion-card
          ><ion-card class="stat-card"
            ><ion-card-content
              ><div class="stat-icon cyan"><ion-icon :icon="gridOutline" /></div>
              <div>
                <span>Paralelos activos</span><strong>{{ paralelosTotales }}</strong>
              </div></ion-card-content
            ></ion-card
          >
        </section>

        <section class="institution-card">
          <div class="section-title">
            <div>
              <p class="eyebrow">DATOS OFICIALES</p>
              <h2>Información institucional</h2>
            </div>
            <ion-badge class="fixed-badge"><ion-icon :icon="lockClosedOutline" /> Datos institucionales</ion-badge>
          </div>
          <div class="institution-grid">
            <div class="institution-field featured">
              <small>Unidad Educativa</small><strong>{{ escuela.nombre }}</strong>
            </div>
            <div class="institution-field">
              <small>Ubicación</small><strong>{{ escuela.ubicacion }}</strong>
            </div>
            <div class="institution-field">
              <small>Municipio</small><strong>{{ escuela.municipio }}</strong>
            </div>
            <div class="institution-field">
              <small>Zona / Unidad Vecinal</small><strong>{{ escuela.zona }}</strong>
            </div>
            <div class="institution-field">
              <small>Departamento</small><strong>{{ escuela.departamento }}</strong>
            </div>
            <div class="institution-field">
              <small>País</small><strong>{{ escuela.pais }}</strong>
            </div>
            <div class="institution-field">
              <small>Gestión académica</small><strong>{{ escuela.gestion }}</strong>
            </div>
            <div class="institution-field"><small>Nivel</small><strong>Educación Secundaria</strong></div>
          </div>
        </section>

        <section class="course-section">
          <div class="section-title">
            <div>
              <p class="eyebrow">ORGANIZACIÓN ACADÉMICA</p>
              <h2>Niveles, cursos y paralelos</h2>
              <p class="section-subtitle">Seis cursos de secundaria con paralelos A, B, C y D.</p>
            </div>
            <ion-badge class="fixed-badge">24 paralelos</ion-badge>
          </div>
          <div class="course-grid">
            <ion-card v-for="curso in cursos" :key="curso.nombre" class="course-card"
              ><ion-card-header
                ><div class="course-heading">
                  <div class="course-icon"><ion-icon :icon="bookOutline" /></div>
                  <div>
                    <ion-card-title>{{ curso.nombre }}</ion-card-title><ion-card-subtitle
                      >Tutor: {{ curso.tutor }}</ion-card-subtitle
                    >
                  </div>
                </div></ion-card-header
              ><ion-card-content
                ><div class="parallel-list">
                  <div v-for="paralelo in paralelosBase" :key="paralelo" class="parallel-row">
                    <span class="parallel-mark">{{ paralelo }}</span><span>Paralelo {{ paralelo }}</span
                    ><ion-note>{{ cuentaParalelo(curso.nombre, paralelo) }} estudiantes</ion-note>
                  </div>
                </div>
                <div class="enrollment-summary">
                  <span>Inscritos en el curso</span><strong>{{ cuentaCurso(curso.nombre) }}</strong>
                </div></ion-card-content
              ></ion-card
            >
          </div>
        </section>

        <section class="directory-card">
          <div class="section-title">
            <div>
              <p class="eyebrow">PADRÓN ESCOLAR</p>
              <h2>Directorio de estudiantes</h2>
              <p class="section-subtitle">Listado completo de matrículas de la unidad educativa.</p>
            </div>
            <ion-badge class="count-badge">{{ estudiantesFiltrados.length }} registros</ion-badge>
          </div>
          <div class="directory-filters">
            <ion-item
              ><ion-select v-model="cursoFiltro" label="Filtrar por curso" label-placement="stacked" interface="popover"
                ><ion-select-option value="Todos">Todos los cursos</ion-select-option
                ><ion-select-option v-for="curso in cursos" :key="curso.nombre" :value="curso.nombre">{{
                  curso.nombre
                }}</ion-select-option></ion-select
              ></ion-item
            ><ion-item
              ><ion-select v-model="paraleloFiltro" label="Paralelo" label-placement="stacked" interface="popover"
                ><ion-select-option value="Todos">Todos</ion-select-option
                ><ion-select-option v-for="paralelo in paralelosBase" :key="paralelo" :value="paralelo">{{
                  paralelo
                }}</ion-select-option></ion-select
              ></ion-item
            ><ion-searchbar v-model="busqueda" placeholder="Nombre o código RUDE" :debounce="100" />
          </div>
          <div class="directory-table-wrap">
            <table class="directory-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Código RUDE</th>
                  <th>Apellidos y nombres</th>
                  <th>Curso</th>
                  <th>Paralelo</th>
                  <th>Promedio anual</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(estudiante, index) in estudiantesFiltrados" :key="estudiante.id">
                  <td>{{ index + 1 }}</td>
                  <td class="code-cell">{{ estudiante.rude }}</td>
                  <td class="name-cell">{{ estudiante.nombre }}</td>
                  <td>{{ estudiante.curso }}</td>
                  <td>
                    <span class="parallel-mark">{{ estudiante.paralelo }}</span>
                  </td>
                  <td class="grade-cell">{{ promedioAnual(estudiante).toFixed(1) }}</td>
                  <td>
                    <ion-badge :class="['status-pill', promedioAnual(estudiante) >= 51 ? 'passed' : 'failed']">{{
                      promedioAnual(estudiante) >= 51 ? 'Aprobado' : 'Reprobado'
                    }}</ion-badge>
                  </td>
                </tr>
                <tr v-if="!estudiantesFiltrados.length">
                  <td colspan="7" class="no-results">No hay estudiantes que coincidan con estos filtros.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main></ion-content
    >
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonNote,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  bookOutline,
  gridOutline,
  lockClosedOutline,
  peopleOutline,
  personOutline,
  schoolOutline,
} from 'ionicons/icons';
import {
  cursos,
  estudiantes,
  escuela,
  paralelosBase,
  promedioAnual,
  usuarios,
  type Estudiante,
} from '@/data/escuelaData';

const cursoFiltro = ref('Todos'),
  paraleloFiltro = ref('Todos'),
  busqueda = ref('');
const docentesActivos = computed(
  () => usuarios.filter((usuario) => usuario.rol === 'Profesor' && usuario.activo).length,
);
const paralelosTotales = computed(() => cursos.reduce((total, curso) => total + curso.paralelos.length, 0));
const estudiantesFiltrados = computed<Estudiante[]>(() =>
  estudiantes
    .filter(
      (estudiante) =>
        (cursoFiltro.value === 'Todos' || estudiante.curso === cursoFiltro.value) &&
        (paraleloFiltro.value === 'Todos' || estudiante.paralelo === paraleloFiltro.value) &&
        `${estudiante.nombre} ${estudiante.rude}`
          .toLocaleLowerCase()
          .includes(busqueda.value.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);
function cuentaParalelo(curso: string, paralelo: string): number {
  return estudiantes.filter((estudiante) => estudiante.curso === curso && estudiante.paralelo === paralelo).length;
}
function cuentaCurso(curso: string): number {
  return estudiantes.filter((estudiante) => estudiante.curso === curso).length;
}
</script>

<style scoped>
.page-bg {
  --background: #f4f6f9;
}
.workspace {
  max-width: 1350px;
  margin: auto;
  padding: 26px clamp(13px, 3vw, 40px) 44px;
}
.page-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}
.heading-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #dbeafe;
  color: #1e3a8a;
  font-size: 28px;
}
.eyebrow {
  margin: 0 0 5px;
  color: #1e3a8a;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.11em;
}
.page-heading h1 {
  margin: 0;
  color: #1e293b;
  font-size: clamp(23px, 3vw, 32px);
}
.page-heading p:last-child {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 12px;
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 17px;
}
.stat-card {
  margin: 0;
  border: 1px solid #e2e8f0;
  border-radius: 15px;
  box-shadow: 0 10px 25px -18px rgba(15, 23, 42, 0.2);
}
.stat-card ion-card-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
}
.stat-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 13px;
  font-size: 20px;
}
.stat-icon.blue {
  background: #dbeafe;
  color: #1d4ed8;
}
.stat-icon.green {
  background: #d1fae5;
  color: #047857;
}
.stat-icon.violet {
  background: #e0e7ff;
  color: #4338ca;
}
.stat-icon.cyan {
  background: #cffafe;
  color: #0e7490;
}
.stat-card span {
  display: block;
  color: #64748b;
  font-size: 10px;
}
.stat-card strong {
  display: block;
  margin-top: 3px;
  color: #1e293b;
  font-size: 21px;
}
.institution-card,
.course-section,
.directory-card {
  margin-top: 14px;
  padding: 19px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 25px -20px rgba(15, 23, 42, 0.22);
}
.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 15px;
}
.section-title h2 {
  margin: 0;
  color: #1e293b;
  font-size: 19px;
}
.section-subtitle {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 11px;
}
.fixed-badge,
.count-badge {
  --background: #eff6ff;
  --color: #1e40af;
  border-radius: 999px;
  padding: 7px 10px;
  font-size: 10px;
}
.fixed-badge ion-icon {
  margin-right: 4px;
  vertical-align: middle;
}
.institution-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}
.institution-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-height: 64px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
}
.institution-field small {
  color: #64748b;
  font-size: 9px;
}
.institution-field strong {
  color: #1e293b;
  font-size: 11px;
  line-height: 1.4;
}
.institution-field.featured {
  grid-column: span 2;
  background: #eff6ff;
  border-color: #bfdbfe;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 11px;
}
.course-card {
  margin: 0;
  border: 1px solid #e2e8f0;
  border-radius: 13px;
  box-shadow: none;
  transition:
    transform 150ms,
    box-shadow 150ms;
}
.course-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px -20px rgba(15, 23, 42, 0.35);
}
.course-card ion-card-header {
  padding: 14px 14px 9px;
}
.course-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}
.course-icon {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 11px;
  background: #dbeafe;
  color: #1e3a8a;
  font-size: 19px;
}
.course-heading ion-card-title {
  color: #1e293b;
  font-size: 14px;
}
.course-heading ion-card-subtitle {
  margin-top: 4px;
  color: #64748b;
  font-size: 10px;
}
.course-card ion-card-content {
  padding: 8px 14px 13px;
}
.parallel-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 7px;
}
.parallel-row {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #475569;
  font-size: 10px;
}
.parallel-mark {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #dbeafe;
  color: #1e3a8a;
  font-size: 10px;
  font-weight: 750;
}
.parallel-row ion-note {
  margin-left: auto;
  color: #64748b;
  font-size: 9px;
  white-space: nowrap;
}
.enrollment-summary {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 9px;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 10px;
}
.enrollment-summary strong {
  color: #1e293b;
}
.directory-filters {
  display: grid;
  grid-template-columns: 1fr 0.7fr minmax(220px, 1.5fr);
  gap: 9px;
  margin-bottom: 12px;
}
.directory-filters ion-item {
  --background: #f8fafc;
  --border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.directory-filters ion-searchbar {
  padding: 0;
  --background: #f8fafc;
  --border-radius: 10px;
}
.directory-table-wrap {
  overflow: auto;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.directory-table {
  width: 100%;
  min-width: 850px;
  border-collapse: separate;
  border-spacing: 0;
  color: #475569;
  font-size: 11px;
}
.directory-table th {
  padding: 11px 9px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 10px;
  letter-spacing: 0.05em;
  text-align: left;
  text-transform: uppercase;
}
.directory-table td {
  padding: 9px;
  border-bottom: 1px solid #e2e8f0;
}
.directory-table tbody tr:hover {
  background: #f8fafc;
}
.code-cell {
  color: #475569;
  font-size: 10px;
  font-weight: 700;
}
.name-cell {
  color: #1e293b;
  font-weight: 650;
}
.grade-cell {
  color: #1e3a8a;
  font-weight: 800;
}
.status-pill {
  border-radius: 999px;
  padding: 6px 9px;
  font-size: 9px;
  font-weight: 750;
}
.passed {
  --background: #d1fae5;
  --color: #047857;
}
.failed {
  --background: #fee2e2;
  --color: #b91c1c;
}
.no-results {
  text-align: center;
  color: #64748b;
}
@media (max-width: 850px) {
  .stat-grid {
    grid-template-columns: 1fr 1fr;
  }
  .institution-grid {
    grid-template-columns: 1fr 1fr;
  }
  .directory-filters {
    grid-template-columns: 1fr 1fr;
  }
  .directory-filters ion-searchbar {
    grid-column: span 2;
  }
}
@media (max-width: 560px) {
  .workspace {
    padding: 17px 11px 30px;
  }
  .heading-icon {
    width: 47px;
    height: 47px;
    font-size: 23px;
  }
  .institution-card,
  .course-section,
  .directory-card {
    padding: 13px;
  }
  .section-title {
    align-items: flex-start;
  }
  .section-title h2 {
    font-size: 16px;
  }
  .institution-grid {
    gap: 7px;
  }
  .institution-field {
    padding: 10px;
  }
  .institution-field.featured {
    grid-column: span 2;
  }
  .stat-card ion-card-content {
    gap: 8px;
    padding: 11px;
  }
  .stat-icon {
    width: 34px;
    height: 34px;
    font-size: 17px;
  }
  .stat-card span {
    font-size: 9px;
  }
  .stat-card strong {
    font-size: 17px;
  }
  .fixed-badge {
    max-width: 115px;
    white-space: normal;
  }
}
</style>
