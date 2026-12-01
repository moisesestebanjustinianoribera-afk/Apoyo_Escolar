<template>
  <ion-page>
    <ion-header
      ><ion-toolbar color="primary"
        ><ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons
        ><ion-title>Libro pedagógico</ion-title></ion-toolbar
      ></ion-header
    >
    <ion-content class="page-bg"
      ><main class="workspace">
        <header class="page-heading">
          <div class="heading-icon"><ion-icon :icon="bookOutline" /></div>
          <div>
            <p class="eyebrow">{{ escuela.nombre }} · GESTIÓN {{ escuela.gestion }}</p>
            <h1>Libro pedagógico</h1>
            <p>Asistencia diaria, historial y avance curricular.</p>
          </div>
        </header>
        <section class="selector-card">
          <ion-item
            ><ion-select v-model="cursoSeleccionado" label="Curso" label-placement="stacked" interface="popover"
              ><ion-select-option v-for="curso in cursos" :key="curso.nombre" :value="curso.nombre">{{
                curso.nombre
              }}</ion-select-option></ion-select
            ></ion-item
          ><ion-item
            ><ion-select v-model="paraleloSeleccionado" label="Paralelo" label-placement="stacked" interface="popover"
              ><ion-select-option v-for="paralelo in paralelosDisponibles" :key="paralelo" :value="paralelo">{{
                paralelo
              }}</ion-select-option></ion-select
            ></ion-item
          ><ion-item v-if="pestana === 'asistencia'"
            ><ion-input v-model="fechaSeleccionada" type="date" label="Fecha de clase" label-placement="stacked"
          /></ion-item>
        </section>
        <ion-segment v-model="pestana" class="book-segment"
          ><ion-segment-button value="asistencia"
            ><ion-icon :icon="calendarOutline" /><ion-label>Asistencia diaria</ion-label></ion-segment-button
          ><ion-segment-button value="historial"
            ><ion-icon :icon="timeOutline" /><ion-label>Historial</ion-label></ion-segment-button
          ><ion-segment-button value="avance"
            ><ion-icon :icon="documentTextOutline" /><ion-label>Avance curricular</ion-label></ion-segment-button
          ></ion-segment
        >

        <section v-if="pestana === 'asistencia'" class="book-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">{{ cursoSeleccionado }} · PARALELO {{ paraleloSeleccionado }}</p>
              <h2>Lista pedagógica del día</h2>
              <p>Marca a cada estudiante y guarda la lista para archivarla en el historial.</p>
            </div>
            <div class="panel-actions">
              <div class="attendance-summary">
                <span>Lista marcada</span><strong>{{ marcados }}/{{ estudiantesDelCurso.length }}</strong>
              </div>
              <ion-button fill="outline" @click="abrirModalEstudiante"
                ><ion-icon slot="start" :icon="personAddOutline" />Añadir estudiante</ion-button
              ><ion-button class="save-list" :disabled="!listaCompleta" @click="guardarLista"
                ><ion-icon slot="start" :icon="saveOutline" />Guardar y reiniciar lista</ion-button
              >
            </div>
          </div>
          <ion-note v-if="mensajeLista" :color="errorLista ? 'danger' : 'success'" class="save-message">{{
            mensajeLista
          }}</ion-note>
          <div v-if="estudiantesDelCurso.length" class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>N°</th>
                  <th>RUDE</th>
                  <th>Apellidos y nombres</th>
                  <th>Historial acumulado</th>
                  <th>Asistencia · {{ fechaSeleccionada }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(estudiante, index) in estudiantesDelCurso" :key="estudiante.id">
                  <td class="row-number">{{ index + 1 }}</td>
                  <td class="rude">{{ estudiante.rude }}</td>
                  <td class="student-name">{{ estudiante.nombre }}</td>
                  <td>
                    <div class="absence-counts">
                      <span class="count-f">F {{ conteoEstudiante(estudiante.id).faltas }}</span
                      ><span class="count-l">L {{ conteoEstudiante(estudiante.id).licencias }}</span
                      ><span class="count-r">R {{ conteoEstudiante(estudiante.id).retrasos }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="attendance-options">
                      <ion-button
                        v-for="estado in estados"
                        :key="estado.valor"
                        size="small"
                        :class="[
                          'attendance-choice',
                          estadoSeleccionado(estudiante.id) === estado.valor ? `selected-${estado.valor}` : '',
                        ]"
                        :fill="estadoSeleccionado(estudiante.id) === estado.valor ? 'solid' : 'outline'"
                        :color="estado.color"
                        :aria-label="`${estado.nombre}: ${estudiante.nombre}`"
                        @click="marcarAsistencia(estudiante.id, estado.valor)"
                        >{{ estado.valor }}<span>{{ estado.nombre }}</span></ion-button
                      >
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state">
            <ion-icon :icon="peopleOutline" />
            <h3>Sin estudiantes en este paralelo</h3>
            <p>Añade una matrícula directamente desde el libro o desde Estudiantes.</p>
            <ion-button @click="abrirModalEstudiante"
              ><ion-icon slot="start" :icon="personAddOutline" />Inscribir estudiante</ion-button
            >
          </div>
          <div class="legend">
            <span><b class="p">P</b> Presente</span><span><b class="f">F</b> Falta</span
            ><span><b class="r">R</b> Retraso</span><span><b class="l">L</b> Licencia</span>
          </div>
          <p v-if="!listaCompleta && estudiantesDelCurso.length" class="table-hint">
            <ion-icon :icon="informationCircleOutline" /> Marca P, F, R o L a cada estudiante para habilitar el guardado
            de la lista.
          </p>
        </section>

        <section v-else-if="pestana === 'historial'" class="book-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">ASISTENCIAS ARCHIVADAS</p>
              <h2>Historial de listas</h2>
              <p>Consulta los registros guardados por fecha, curso y paralelo.</p>
            </div>
            <ion-badge class="history-count">{{ historialFiltrado.length }} listas</ion-badge>
          </div>
          <div v-if="historialFiltrado.length" class="history-layout">
            <div class="history-list">
              <ion-card
                v-for="registro in historialFiltrado"
                :key="registro.id"
                class="history-card"
                :class="{ 'history-selected': registro.id === historialSeleccionadoId }"
                @click="historialSeleccionadoId = registro.id"
                ><ion-card-content
                  ><div class="history-card-top">
                    <div class="date-icon"><ion-icon :icon="calendarOutline" /></div>
                    <div>
                      <h3>{{ fechaLegible(registro.fecha) }}</h3>
                      <p>{{ registro.curso }} · Paralelo {{ registro.paralelo }}</p>
                    </div>
                  </div>
                  <div class="history-totals">
                    <span class="count-p">P {{ contarEstado(registro, 'P') }}</span
                    ><span class="count-f">F {{ contarEstado(registro, 'F') }}</span
                    ><span class="count-r">R {{ contarEstado(registro, 'R') }}</span
                    ><span class="count-l">L {{ contarEstado(registro, 'L') }}</span>
                  </div></ion-card-content
                ></ion-card
              >
            </div>
            <article v-if="detalleHistorial" class="history-detail">
              <div class="detail-heading">
                <div>
                  <p class="eyebrow">DETALLE DEL REGISTRO</p>
                  <h3>{{ fechaLegible(detalleHistorial.fecha) }}</h3>
                  <p>{{ detalleHistorial.curso }} · Paralelo {{ detalleHistorial.paralelo }}</p>
                </div>
                <ion-badge class="history-count">{{ detalleHistorial.registros.length }} estudiantes</ion-badge>
              </div>
              <div class="history-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>N°</th>
                      <th>RUDE</th>
                      <th>Estudiante</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(registro, index) in detalleHistorial.registros" :key="registro.estudianteId">
                      <td>{{ index + 1 }}</td>
                      <td>{{ rudeDeEstudiante(registro.estudianteId) }}</td>
                      <td>{{ registro.nombre }}</td>
                      <td>
                        <ion-badge :class="['state-pill', `state-${registro.estado}`]">{{
                          nombreEstado(registro.estado)
                        }}</ion-badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>
          </div>
          <div v-else class="empty-state">
            <ion-icon :icon="timeOutline" />
            <h3>Aún no hay listas guardadas</h3>
            <p>Completa la asistencia diaria y selecciona “Guardar y reiniciar lista”.</p>
          </div>
        </section>

        <section v-else class="book-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">{{ cursoSeleccionado }} · PARALELO {{ paraleloSeleccionado }}</p>
              <h2>Avance curricular</h2>
              <p>Temas, tareas y observaciones de las clases.</p>
            </div>
            <ion-button class="add-topic" @click="abrirTema"
              ><ion-icon slot="start" :icon="addCircleOutline" />Añadir tema</ion-button
            >
          </div>
          <ion-list v-if="temasFiltrados.length" class="topic-list"
            ><ion-item v-for="tema in temasFiltrados" :key="tema.id" lines="full"
              ><div slot="start" class="topic-icon"><ion-icon :icon="documentTextOutline" /></div>
              <ion-label class="ion-text-wrap"
                ><div class="topic-date">{{ fechaLegible(tema.fecha) }}</div>
                <h3>{{ tema.tema }}</h3>
                <p><b>Tareas:</b> {{ tema.tareas || 'Sin tareas asignadas' }}</p>
                <p v-if="tema.observaciones"><b>Observaciones:</b> {{ tema.observaciones }}</p></ion-label
              ><ion-button
                slot="end"
                fill="clear"
                color="danger"
                aria-label="Eliminar tema"
                @click="eliminarTema(tema.id)"
                ><ion-icon slot="icon-only" :icon="trashOutline" /></ion-button></ion-item
          ></ion-list>
          <div v-else class="empty-state">
            <ion-icon :icon="documentTextOutline" />
            <h3>No hay temas registrados</h3>
            <p>Añade el contenido avanzado para este curso y paralelo.</p>
          </div>
        </section>
      </main>
      <ion-modal :is-open="modalEstudiante" @didDismiss="cerrarModalEstudiante"
        ><ion-header
          ><ion-toolbar color="primary"
            ><ion-title>Inscribir estudiante desde el libro</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="cerrarModalEstudiante">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        ><ion-content class="ion-padding modal-surface"
          ><p class="modal-lead">{{ cursoSeleccionado }} · Paralelo {{ paraleloSeleccionado }}</p>
          <ion-item
            ><ion-input
              v-model="nuevoEstudiante.nombre"
              label="Apellidos y nombres"
              label-placement="stacked"
              placeholder="Nombre completo" /></ion-item
          ><ion-item
            ><ion-input
              v-model="nuevoEstudiante.rude"
              label="Código RUDE"
              label-placement="stacked"
              placeholder="RUDE-JP2-0013" /></ion-item
          ><ion-note v-if="errorEstudiante" color="danger">{{ errorEstudiante }}</ion-note
          ><ion-button expand="block" class="save-topic" @click="inscribirDesdeLibro"
            ><ion-icon slot="start" :icon="checkmarkCircleOutline" />Inscribir en {{ paraleloSeleccionado }}</ion-button
          ></ion-content
        ></ion-modal
      >
      <ion-modal :is-open="modalTema" @didDismiss="modalTema = false"
        ><ion-header
          ><ion-toolbar color="primary"
            ><ion-title>Registrar tema avanzado</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="modalTema = false">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        ><ion-content class="ion-padding modal-surface"
          ><p class="modal-lead">{{ cursoSeleccionado }} · Paralelo {{ paraleloSeleccionado }}</p>
          <ion-item
            ><ion-input
              v-model="formTema.fecha"
              type="date"
              label="Fecha de clase"
              label-placement="stacked" /></ion-item
          ><ion-item
            ><ion-input
              v-model="formTema.tema"
              label="Tema avanzado"
              label-placement="stacked"
              placeholder="Contenido desarrollado" /></ion-item
          ><ion-item
            ><ion-textarea
              v-model="formTema.tareas"
              label="Tareas asignadas"
              label-placement="stacked"
              :auto-grow="true"
              placeholder="Actividad o práctica" /></ion-item
          ><ion-item
            ><ion-textarea
              v-model="formTema.observaciones"
              label="Observaciones del docente"
              label-placement="stacked"
              :auto-grow="true"
              placeholder="Notas de seguimiento" /></ion-item
          ><ion-note v-if="errorTema" color="danger">{{ errorTema }}</ion-note
          ><ion-button expand="block" class="save-topic" @click="guardarTema"
            ><ion-icon slot="start" :icon="checkmarkCircleOutline" />Guardar en el libro</ion-button
          ></ion-content
        ></ion-modal
      >
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref, toRef, watch } from 'vue';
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
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  addCircleOutline,
  bookOutline,
  calendarOutline,
  checkmarkCircleOutline,
  documentTextOutline,
  informationCircleOutline,
  peopleOutline,
  personAddOutline,
  saveOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import {
  asistenciasDiarias,
  cursos,
  estudiantes,
  escuela,
  historialAsistencias,
  preferencias,
  siguienteId,
  temasAvanzados,
  type EstadoAsistencia,
  type RegistroAsistencia,
} from '@/data/escuelaData';

const pestana = ref<'asistencia' | 'historial' | 'avance'>('asistencia');
const cursoSeleccionado = ref(cursos[0]?.nombre ?? '1ro de Secundaria');
const paraleloSeleccionado = ref(cursos[0]?.paralelos[0] ?? 'A');
const modalEstudiante = ref(false),
  modalTema = ref(false),
  errorTema = ref(''),
  errorEstudiante = ref(''),
  mensajeLista = ref(''),
  errorLista = ref(false),
  historialSeleccionadoId = ref('');
function fechaLocal(): string {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}
const fechaSeleccionada = toRef(preferencias, 'fechaAsistenciaActual');
const paralelosDisponibles = computed(
  () => cursos.find((curso) => curso.nombre === cursoSeleccionado.value)?.paralelos ?? [],
);
watch(cursoSeleccionado, () => {
  if (!paralelosDisponibles.value.includes(paraleloSeleccionado.value))
    paraleloSeleccionado.value = paralelosDisponibles.value[0] ?? 'A';
});
const estudiantesDelCurso = computed(() =>
  estudiantes
    .filter(
      (estudiante) =>
        estudiante.curso === cursoSeleccionado.value && estudiante.paralelo === paraleloSeleccionado.value,
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);
const temasFiltrados = computed(() =>
  temasAvanzados
    .filter((tema) => tema.curso === cursoSeleccionado.value && tema.paralelo === paraleloSeleccionado.value)
    .sort((a, b) => b.fecha.localeCompare(a.fecha)),
);
const historialFiltrado = computed(() =>
  historialAsistencias
    .filter(
      (registro) => registro.curso === cursoSeleccionado.value && registro.paralelo === paraleloSeleccionado.value,
    )
    .sort((a, b) => b.fecha.localeCompare(a.fecha)),
);
const detalleHistorial = computed(
  () =>
    historialFiltrado.value.find((registro) => registro.id === historialSeleccionadoId.value) ??
    historialFiltrado.value[0] ??
    null,
);
const estados: { valor: EstadoAsistencia; nombre: string; color: string }[] = [
  { valor: 'P', nombre: 'Presente', color: 'success' },
  { valor: 'F', nombre: 'Falta', color: 'danger' },
  { valor: 'R', nombre: 'Retraso', color: 'warning' },
  { valor: 'L', nombre: 'Licencia', color: 'tertiary' },
];
const nuevoEstudiante = reactive({ nombre: '', rude: '' });
const nuevoTema = () => ({ fecha: fechaLocal(), tema: '', tareas: '', observaciones: '' }),
  formTema = reactive(nuevoTema());
function claveAsistencia(id: number): string {
  return `${fechaSeleccionada.value}:${id}`;
}
function estadoSeleccionado(id: number): EstadoAsistencia | '' {
  return asistenciasDiarias[claveAsistencia(id)] ?? '';
}
const marcados = computed(
  () => estudiantesDelCurso.value.filter((estudiante) => Boolean(estadoSeleccionado(estudiante.id))).length,
);
const listaCompleta = computed(
  () => estudiantesDelCurso.value.length > 0 && marcados.value === estudiantesDelCurso.value.length,
);
function marcarAsistencia(id: number, estado: EstadoAsistencia): void {
  asistenciasDiarias[claveAsistencia(id)] = estado;
  mensajeLista.value = '';
  errorLista.value = false;
}
function resumenEstudiante(id: number) {
  const estadosGuardados = historialAsistencias.flatMap((registro) =>
    registro.registros.filter((item) => item.estudianteId === id).map((item) => item.estado),
  );
  return {
    faltas: estadosGuardados.filter((estado) => estado === 'F').length,
    licencias: estadosGuardados.filter((estado) => estado === 'L').length,
    retrasos: estadosGuardados.filter((estado) => estado === 'R').length,
  };
}
function conteoEstudiante(id: number) {
  return resumenEstudiante(id);
}
function siguienteFecha(valor: string): string {
  const fecha = new Date(`${valor}T12:00:00`);
  fecha.setDate(fecha.getDate() + 1);
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}
function guardarLista(): void {
  if (!listaCompleta.value) {
    errorLista.value = true;
    mensajeLista.value = 'Marca el estado de asistencia de cada estudiante antes de guardar.';
    return;
  }
  const id = `${fechaSeleccionada.value}|${cursoSeleccionado.value}|${paraleloSeleccionado.value}`;
  const registro: RegistroAsistencia = {
    id,
    fecha: fechaSeleccionada.value,
    curso: cursoSeleccionado.value,
    paralelo: paraleloSeleccionado.value,
    registros: estudiantesDelCurso.value.map((estudiante) => ({
      estudianteId: estudiante.id,
      nombre: estudiante.nombre,
      estado: estadoSeleccionado(estudiante.id) as EstadoAsistencia,
    })),
  };
  const index = historialAsistencias.findIndex((item) => item.id === id);
  if (index >= 0) historialAsistencias[index] = registro;
  else historialAsistencias.unshift(registro);
  for (const estudiante of estudiantesDelCurso.value) delete asistenciasDiarias[claveAsistencia(estudiante.id)];
  mensajeLista.value = `Lista del ${fechaLegible(registro.fecha)} guardada. Ya puedes tomar asistencia para la siguiente fecha.`;
  errorLista.value = false;
  fechaSeleccionada.value = siguienteFecha(fechaSeleccionada.value);
  historialSeleccionadoId.value = id;
}
function contarEstado(registro: RegistroAsistencia, estado: EstadoAsistencia): number {
  return registro.registros.filter((item) => item.estado === estado).length;
}
function rudeDeEstudiante(id: number): string {
  return estudiantes.find((estudiante) => estudiante.id === id)?.rude ?? '—';
}
function nombreEstado(estado: EstadoAsistencia): string {
  return estados.find((item) => item.valor === estado)?.nombre ?? estado;
}
function abrirModalEstudiante(): void {
  nuevoEstudiante.nombre = '';
  nuevoEstudiante.rude = '';
  errorEstudiante.value = '';
  modalEstudiante.value = true;
}
function cerrarModalEstudiante(): void {
  modalEstudiante.value = false;
  errorEstudiante.value = '';
}
function inscribirDesdeLibro(): void {
  const nombre = nuevoEstudiante.nombre.trim(),
    rude = nuevoEstudiante.rude.trim();
  if (!nombre || !rude) {
    errorEstudiante.value = 'Completa el nombre y el código RUDE.';
    return;
  }
  if (estudiantes.some((estudiante) => estudiante.rude.toLowerCase() === rude.toLowerCase())) {
    errorEstudiante.value = 'Ese código RUDE ya está registrado.';
    return;
  }
  const nota = () => ({ saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0, notaManual: null });
  estudiantes.push({
    id: siguienteId(estudiantes),
    nombre,
    rude,
    curso: cursoSeleccionado.value,
    paralelo: paraleloSeleccionado.value,
    notas: { t1: nota(), t2: nota(), t3: nota() },
  });
  cerrarModalEstudiante();
}
function abrirTema(): void {
  Object.assign(formTema, nuevoTema());
  errorTema.value = '';
  modalTema.value = true;
}
function guardarTema(): void {
  if (!formTema.tema.trim()) {
    errorTema.value = 'Escribe el tema avanzado antes de guardar.';
    return;
  }
  temasAvanzados.unshift({
    id: siguienteId(temasAvanzados),
    curso: cursoSeleccionado.value,
    paralelo: paraleloSeleccionado.value,
    fecha: formTema.fecha || fechaLocal(),
    tema: formTema.tema.trim(),
    tareas: formTema.tareas.trim(),
    observaciones: formTema.observaciones.trim(),
  });
  modalTema.value = false;
  errorTema.value = '';
}
function eliminarTema(id: number): void {
  const index = temasAvanzados.findIndex((tema) => tema.id === id);
  if (index >= 0) temasAvanzados.splice(index, 1);
}
function fechaLegible(valor: string): string {
  return new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date(`${valor}T12:00:00`));
}
</script>

<style scoped>
.page-bg {
  --background: #f4f6f9;
}
.workspace {
  max-width: 1250px;
  margin: auto;
  padding: 26px clamp(13px, 3vw, 38px) 44px;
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
  font-size: clamp(24px, 3vw, 32px);
}
.page-heading p:last-child {
  margin: 5px 0;
  color: #64748b;
  font-size: 12px;
}
.selector-card,
.book-panel {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 25px -20px rgba(15, 23, 42, 0.24);
}
.selector-card {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
}
.selector-card ion-item {
  --background: #f8fafc;
  --border-radius: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.book-segment {
  margin: 15px 0;
  padding: 4px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: white;
}
.book-segment ion-segment-button {
  --border-radius: 9px;
  --color: #64748b;
  --color-checked: #1e3a8a;
  --indicator-color: #dbeafe;
  --indicator-box-shadow: none;
  min-height: 44px;
  font-weight: 650;
}
.book-panel {
  padding: 19px;
}
.panel-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin-bottom: 15px;
}
.panel-heading h2 {
  margin: 0;
  color: #1e293b;
  font-size: 19px;
}
.panel-heading p:last-child {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 11px;
}
.panel-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.panel-actions ion-button,
.add-topic,
.save-topic {
  --border-radius: 10px;
  --box-shadow: none;
  font-weight: 650;
}
.attendance-summary {
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  gap: 0 8px;
  padding: 9px 12px;
  border: 1px solid #bfdbfe;
  border-radius: 11px;
  background: #eff6ff;
}
.attendance-summary span {
  color: #1e40af;
  font-size: 9px;
}
.attendance-summary strong {
  grid-row: span 2;
  color: #1e3a8a;
  font-size: 18px;
}
.attendance-summary small {
  color: #64748b;
  font-size: 9px;
  text-align: right;
}
.save-list {
  --background: #1e3a8a;
  --color: white;
}
.save-list[disabled] {
  --background: #cbd5e1;
  --color: #64748b;
  opacity: 0.85;
}
.save-message {
  display: block;
  margin: 0 0 11px;
}
.table-wrap,
.history-table-wrap {
  overflow: auto;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
}
table {
  width: 100%;
  min-width: 960px;
  border-collapse: separate;
  border-spacing: 0;
  color: #475569;
  font-size: 11px;
}
th {
  padding: 11px 10px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 10px;
  letter-spacing: 0.05em;
  text-align: left;
  text-transform: uppercase;
}
td {
  padding: 10px;
  border-bottom: 1px solid #e2e8f0;
}
tbody tr:hover {
  background: #f8fafc;
}
.row-number {
  color: #94a3b8;
  text-align: center;
}
.rude {
  color: #64748b;
  font-size: 10px;
  font-weight: 700;
}
.student-name {
  min-width: 205px;
  color: #1e293b;
  font-weight: 650;
}
.absence-counts,
.history-totals {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.absence-counts span,
.history-totals span {
  padding: 5px 7px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 750;
}
.count-f {
  background: #fee2e2;
  color: #b91c1c;
}
.count-l {
  background: #e0e7ff;
  color: #4338ca;
}
.count-r {
  background: #fef3c7;
  color: #92400e;
}
.count-p {
  background: #d1fae5;
  color: #047857;
}
.attendance-options {
  display: flex;
  gap: 5px;
}
.attendance-choice {
  --border-radius: 9px;
  --box-shadow: none;
  height: 34px;
  margin: 0;
  font-weight: 750;
}
.attendance-choice span {
  margin-left: 5px;
  font-size: 9px;
  font-weight: 500;
}
.selected-P {
  --background: #10b981;
  --color: #fff;
}
.selected-F {
  --background: #ef4444;
  --color: #fff;
}
.selected-R {
  --background: #f59e0b;
  --color: #fff;
}
.selected-L {
  --background: #6366f1;
  --color: #fff;
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 13px;
  color: #64748b;
  font-size: 10px;
}
.legend span {
  display: flex;
  align-items: center;
  gap: 5px;
}
.legend b {
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  font-size: 9px;
}
.legend .p {
  background: #d1fae5;
  color: #047857;
}
.legend .f {
  background: #fee2e2;
  color: #b91c1c;
}
.legend .r {
  background: #fef3c7;
  color: #92400e;
}
.legend .l {
  background: #e0e7ff;
  color: #4338ca;
}
.table-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 12px 0 0;
  color: #64748b;
  font-size: 10px;
}
.history-count {
  --background: #eff6ff;
  --color: #1e40af;
  border-radius: 999px;
  padding: 7px 10px;
}
.history-layout {
  display: grid;
  grid-template-columns: minmax(260px, 0.8fr) minmax(0, 1.6fr);
  gap: 14px;
  align-items: start;
}
.history-list {
  display: grid;
  gap: 9px;
  max-height: 650px;
  overflow: auto;
}
.history-card {
  margin: 0;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  box-shadow: none;
  cursor: pointer;
  transition:
    border-color 140ms,
    background-color 140ms;
}
.history-card:hover,
.history-selected {
  border-color: #93c5fd;
  background: #f8fbff;
}
.history-card ion-card-content {
  padding: 12px;
}
.history-card-top {
  display: flex;
  align-items: center;
  gap: 10px;
}
.date-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: #dbeafe;
  color: #1e3a8a;
}
.history-card h3 {
  margin: 0;
  color: #1e293b;
  font-size: 12px;
}
.history-card p,
.detail-heading p:last-child {
  margin: 4px 0;
  color: #64748b;
  font-size: 10px;
}
.history-totals {
  margin: 11px 0 0 46px;
}
.history-detail {
  padding: 15px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
}
.detail-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 13px;
}
.detail-heading h3 {
  margin: 0;
  color: #1e293b;
  font-size: 17px;
}
.history-table-wrap table {
  min-width: 500px;
}
.state-pill {
  border-radius: 999px;
  padding: 5px 8px;
  font-size: 9px;
}
.state-P {
  --background: #d1fae5;
  --color: #047857;
}
.state-F {
  --background: #fee2e2;
  --color: #b91c1c;
}
.state-R {
  --background: #fef3c7;
  --color: #92400e;
}
.state-L {
  --background: #e0e7ff;
  --color: #4338ca;
}
.empty-state {
  padding: 34px 12px;
  color: #64748b;
  text-align: center;
}
.empty-state > ion-icon {
  color: #94a3b8;
  font-size: 36px;
}
.empty-state h3 {
  color: #1e293b;
}
.empty-state ion-button {
  --border-radius: 10px;
  --box-shadow: none;
}
.topic-list {
  border: 1px solid #e2e8f0;
  border-radius: 11px;
}
.topic-list ion-item {
  --background: #fff;
  --border-color: #e2e8f0;
  --padding-start: 13px;
  --inner-padding-end: 10px;
}
.topic-icon {
  display: grid;
  place-items: center;
  width: 37px;
  height: 37px;
  border-radius: 11px;
  background: #dbeafe;
  color: #1e3a8a;
}
.topic-date {
  margin-bottom: 4px;
  color: #3b82f6;
  font-size: 10px;
  font-weight: 700;
}
.topic-list h3 {
  margin: 3px 0;
  color: #1e293b;
  font-size: 14px;
}
.topic-list p {
  margin: 5px 0;
  color: #64748b;
  font-size: 11px;
}
.modal-surface {
  --background: #f4f6f9;
}
.modal-surface ion-item {
  --background: #fff;
  --border-radius: 10px;
  margin-bottom: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.modal-lead {
  color: #64748b;
  font-size: 12px;
}
.save-topic {
  margin-top: 15px;
}
@media (max-width: 850px) {
  .panel-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .panel-actions {
    justify-content: flex-start;
  }
  .history-layout {
    grid-template-columns: 1fr;
  }
  .history-list {
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    max-height: none;
  }
}
@media (max-width: 600px) {
  .workspace {
    padding: 17px 11px 30px;
  }
  .selector-card {
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .selector-card ion-item:last-child {
    grid-column: span 2;
  }
  .book-panel {
    padding: 12px;
  }
  .panel-heading h2 {
    font-size: 16px;
  }
  .panel-actions {
    width: 100%;
  }
  .panel-actions ion-button {
    flex: 1;
    min-width: 135px;
    font-size: 10px;
  }
  .attendance-summary {
    flex: 1;
  }
  .attendance-options {
    gap: 3px;
  }
  .attendance-choice {
    --padding-start: 6px;
    --padding-end: 6px;
  }
  .attendance-choice span {
    display: none;
  }
  .detail-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
