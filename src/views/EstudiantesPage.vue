<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button default-href="/home" text="Volver" /></ion-buttons>
        <ion-title>Registro pedagógico</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="page-bg">
      <main class="workspace">
        <header class="page-heading">
          <div class="heading-icon"><ion-icon :icon="schoolOutline" /></div>
          <div>
            <p class="eyebrow">{{ escuela.nombre }} · GESTIÓN {{ escuela.gestion }}</p>
            <h1>Registro de calificaciones</h1>
            <p>{{ escuela.ubicacion }}</p>
          </div>
        </header>

        <section class="grade-controls">
          <div class="control-heading">
            <div>
              <p class="eyebrow">LIBRETA TRIMESTRAL</p>
              <h2>Trimestre activo</h2>
            </div>
            <ion-button fill="outline" @click="reporteGeneralAbierto = true"
              ><ion-icon slot="start" :icon="documentTextOutline" />Generar reportes del paralelo</ion-button
            >
          </div>
          <ion-segment v-if="vistaActiva === 'trimestre'" v-model="trimestreActivo" class="term-segment">
            <ion-segment-button value="t1"><ion-label>1er Trimestre</ion-label></ion-segment-button>
            <ion-segment-button value="t2"><ion-label>2do Trimestre</ion-label></ion-segment-button>
            <ion-segment-button value="t3"><ion-label>3er Trimestre</ion-label></ion-segment-button>
          </ion-segment>
          <div class="filter-grid">
            <ion-item
              ><ion-select v-model="cursoFiltro" label="Curso" label-placement="stacked" interface="popover"
                ><ion-select-option value="Todos">Todos los cursos</ion-select-option
                ><ion-select-option v-for="curso in cursos" :key="curso.nombre" :value="curso.nombre">{{
                  curso.nombre
                }}</ion-select-option></ion-select
              ></ion-item
            >
            <ion-item
              ><ion-select v-model="paraleloFiltro" label="Paralelo" label-placement="stacked" interface="popover"
                ><ion-select-option value="Todos">Todos los paralelos</ion-select-option
                ><ion-select-option v-for="paralelo in paralelosBase" :key="paralelo" :value="paralelo">{{
                  paralelo
                }}</ion-select-option></ion-select
              ></ion-item
            >
            <ion-searchbar v-model="busqueda" placeholder="Buscar por nombre o RUDE" :debounce="100" />
          </div>
        </section>

        <ion-segment v-model="vistaActiva" class="view-switch">
          <ion-segment-button value="trimestre"
            ><ion-icon :icon="createOutline" /><ion-label>Registro por trimestre</ion-label></ion-segment-button
          >
          <ion-segment-button value="centralizador"
            ><ion-icon :icon="statsChartOutline" /><ion-label>Lista final de boletines</ion-label></ion-segment-button
          >
        </ion-segment>

        <section class="quick-entry">
          <div class="quick-title">
            <div class="quick-icon"><ion-icon :icon="personAddOutline" /></div>
            <div>
              <h2>Inscripción rápida</h2>
              <p>Ingresa al estudiante y comienza a calificar de inmediato.</p>
            </div>
          </div>
          <div class="quick-fields">
            <ion-input
              v-model="registroRapido.nombre"
              label="Apellidos y nombres"
              label-placement="stacked"
              placeholder="Nombre completo"
              @keyup.enter="agregarRapido"
            />
            <ion-select v-model="registroRapido.curso" label="Curso" label-placement="stacked" interface="popover"
              ><ion-select-option v-for="curso in cursos" :key="curso.nombre" :value="curso.nombre">{{
                curso.nombre
              }}</ion-select-option></ion-select
            >
            <ion-select v-model="registroRapido.paralelo" label="Paralelo" label-placement="stacked" interface="popover"
              ><ion-select-option v-for="paralelo in paralelosBase" :key="paralelo" :value="paralelo">{{
                paralelo
              }}</ion-select-option></ion-select
            >
            <ion-input
              v-model="registroRapido.rude"
              label="Código RUDE"
              label-placement="stacked"
              placeholder="RUDE-JP2-0013"
              @keyup.enter="agregarRapido"
            />
            <ion-button class="quick-add" @click="agregarRapido"
              ><ion-icon slot="start" :icon="addCircleOutline" />Añadir a la lista</ion-button
            >
            <ion-button fill="clear" class="full-form" @click="abrirFormularioCompleto">Formulario completo</ion-button>
          </div>
          <ion-note v-if="errorRegistro" color="danger" class="entry-error">{{ errorRegistro }}</ion-note>
        </section>

        <section class="summary-grid">
          <div>
            <ion-icon :icon="peopleOutline" /><span>Estudiantes en lista</span
            ><strong>{{ estudiantesFiltrados.length }}</strong>
          </div>
          <div>
            <ion-icon :icon="checkmarkCircleOutline" color="success" /><span>Aprobados anual</span
            ><strong>{{ aprobados }}</strong>
          </div>
          <div>
            <ion-icon :icon="alertCircleOutline" color="danger" /><span>Reprobados anual</span
            ><strong>{{ estudiantesFiltrados.length - aprobados }}</strong>
          </div>
          <div>
            <ion-icon :icon="statsChartOutline" /><span>Promedio anual</span
            ><strong>{{ promedioGrupo.toFixed(1) }}</strong>
          </div>
        </section>

        <section v-if="vistaActiva === 'trimestre'" class="roster-card">
          <div class="roster-heading">
            <div>
              <p class="eyebrow">PLANILLA DOCENTE</p>
              <h2>Estudiantes de la unidad educativa</h2>
              <p>Orden alfabético · calificación sobre 100 puntos</p>
            </div>
            <ion-badge class="approval-note">Mínimo de aprobación: 51 puntos</ion-badge>
          </div>
          <div v-if="estudiantesFiltrados.length" class="table-scroll">
            <table class="grade-table">
              <thead>
                <tr>
                  <th class="number-heading">N°</th>
                  <th>RUDE</th>
                  <th>Apellidos y nombres</th>
                  <th>Curso</th>
                  <th>Par.</th>
                  <th>SABER<br /><small>45 pts</small></th>
                  <th>HACER<br /><small>40 pts</small></th>
                  <th>ASISTENCIA / SER<br /><small>10 pts</small></th>
                  <th>AUTOEVALUACIÓN<br /><small>5 pts</small></th>
                  <th>NOTA {{ etiquetaTrimestre.toUpperCase() }}</th>
                  <th>PROMEDIO ANUAL</th>
                  <th>ESTADO</th>
                  <th>CASILLEROS</th>
                  <th>BOLETÍN</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(estudiante, index) in estudiantesFiltrados" :key="estudiante.id">
                  <td class="number-cell">{{ index + 1 }}</td>
                  <td>
                    <span class="rude-code">{{ estudiante.rude }}</span>
                  </td>
                  <td class="student-name">{{ estudiante.nombre }}</td>
                  <td>{{ estudiante.curso }}</td>
                  <td>
                    <span class="parallel-badge">{{ estudiante.paralelo }}</span>
                  </td>
                  <td>
                    <ion-input
                      v-model.number="estudiante.notas[trimestreActivo].saber"
                      class="score-input"
                      :class="{ 'score-low': estudiante.notas[trimestreActivo].saber < 23 }"
                      type="number"
                      min="0"
                      max="45"
                      inputmode="numeric"
                      :data-student-id="estudiante.id"
                      data-component="saber"
                      aria-label="Saber sobre 45"
                      @ionInput="usarNotaDirecta(estudiante, 'saber')"
                      @ion-blur="validarNota(estudiante, 'saber', 45)"
                      @keydown.enter.prevent="moverSiguiente($event, estudiante.id, 'saber')"
                      @keydown.tab="moverSiguiente($event, estudiante.id, 'saber')"
                    />
                  </td>
                  <td>
                    <ion-input
                      v-model.number="estudiante.notas[trimestreActivo].hacer"
                      class="score-input"
                      :class="{ 'score-low': estudiante.notas[trimestreActivo].hacer < 21 }"
                      type="number"
                      min="0"
                      max="40"
                      inputmode="numeric"
                      :data-student-id="estudiante.id"
                      data-component="hacer"
                      aria-label="Hacer sobre 40"
                      @ionInput="usarNotaDirecta(estudiante, 'hacer')"
                      @ion-blur="validarNota(estudiante, 'hacer', 40)"
                      @keydown.enter.prevent="moverSiguiente($event, estudiante.id, 'hacer')"
                      @keydown.tab="moverSiguiente($event, estudiante.id, 'hacer')"
                    />
                  </td>
                  <td>
                    <ion-input
                      v-model.number="estudiante.notas[trimestreActivo].asistencia"
                      class="score-input"
                      :class="{ 'score-low': estudiante.notas[trimestreActivo].asistencia < 5 }"
                      type="number"
                      min="0"
                      max="10"
                      inputmode="numeric"
                      :data-student-id="estudiante.id"
                      data-component="asistencia"
                      aria-label="Asistencia ser sobre 10"
                      @ionInput="quitarNotaManual(estudiante)"
                      @ion-blur="validarNota(estudiante, 'asistencia', 10)"
                      @keydown.enter.prevent="moverSiguiente($event, estudiante.id, 'asistencia')"
                      @keydown.tab="moverSiguiente($event, estudiante.id, 'asistencia')"
                    />
                  </td>
                  <td>
                    <ion-input
                      v-model.number="estudiante.notas[trimestreActivo].autoevaluacion"
                      class="score-input"
                      :class="{ 'score-low': estudiante.notas[trimestreActivo].autoevaluacion < 2.5 }"
                      type="number"
                      min="0"
                      max="5"
                      inputmode="numeric"
                      :data-student-id="estudiante.id"
                      data-component="autoevaluacion"
                      aria-label="Autoevaluación sobre 5"
                      @ionInput="quitarNotaManual(estudiante)"
                      @ion-blur="validarNota(estudiante, 'autoevaluacion', 5)"
                      @keydown.enter.prevent="moverSiguiente($event, estudiante.id, 'autoevaluacion')"
                      @keydown.tab="moverSiguiente($event, estudiante.id, 'autoevaluacion')"
                    />
                  </td>
                  <td class="term-total">{{ totalTrimestre(estudiante.notas[trimestreActivo]).toFixed(1) }}</td>
                  <td class="annual-average">{{ promedioAnual(estudiante).toFixed(1) }}</td>
                  <td>
                    <ion-badge :class="['status-pill', promedioAnual(estudiante) >= 51 ? 'is-passed' : 'is-failed']">{{
                      promedioAnual(estudiante) >= 51 ? 'Aprobado' : 'Reprobado'
                    }}</ion-badge>
                  </td>
                  <td>
                    <ion-button
                      fill="clear"
                      size="small"
                      class="report-action"
                      :aria-label="`Abrir calculadora de casilleros para ${estudiante.nombre}`"
                      @click="abrirCalculadora(estudiante)"
                      ><ion-icon slot="start" :icon="calculatorOutline" />Sub-notas</ion-button
                    >
                  </td>
                  <td>
                    <ion-button
                      fill="clear"
                      size="small"
                      class="report-action"
                      :aria-label="`Ver boletín de ${estudiante.nombre}`"
                      @click="abrirBoletin(estudiante)"
                      ><ion-icon slot="start" :icon="documentTextOutline" />Ver boletín</ion-button
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state">
            <ion-icon :icon="searchOutline" />
            <h3>No hay estudiantes para mostrar</h3>
            <p>Ajusta los filtros o añade una nueva matrícula.</p>
          </div>
          <p class="table-help">
            <ion-icon :icon="informationCircleOutline" /> Usa Enter o Tab para avanzar al mismo casillero del siguiente
            estudiante.
          </p>
        </section>
        <section v-else class="roster-card centralizer-card">
          <div class="roster-heading">
            <div>
              <p class="eyebrow">CENTRALIZADOR ANUAL</p>
              <h2>Lista final de boletines</h2>
              <p>Las notas trimestrales se calculan desde los casilleros o se pueden ajustar directamente aquí.</p>
            </div>
            <ion-badge class="approval-note">Promedio anual sobre 100</ion-badge>
          </div>
          <div v-if="estudiantesFiltrados.length" class="table-scroll">
            <table class="grade-table centralizer-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>RUDE</th>
                  <th>Apellidos y nombres</th>
                  <th>Curso</th>
                  <th>Par.</th>
                  <th>1° TRIMESTRE</th>
                  <th>2° TRIMESTRE</th>
                  <th>3° TRIMESTRE</th>
                  <th>NOTA FINAL ANUAL</th>
                  <th>ESTADO</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(estudiante, index) in estudiantesFiltrados" :key="estudiante.id">
                  <td class="number-cell">{{ index + 1 }}</td>
                  <td>
                    <span class="rude-code">{{ estudiante.rude }}</span>
                  </td>
                  <td class="student-name">{{ estudiante.nombre }}</td>
                  <td>{{ estudiante.curso }}</td>
                  <td>
                    <span class="parallel-badge">{{ estudiante.paralelo }}</span>
                  </td>
                  <td>
                    <ion-input
                      class="central-score"
                      type="number"
                      min="0"
                      max="100"
                      inputmode="decimal"
                      :value="totalTrimestre(estudiante.notas.t1).toFixed(1)"
                      :aria-label="`Nota 1er trimestre ${estudiante.nombre}`"
                      @ionInput="actualizarTotalManual(estudiante, 't1', $event)"
                      @ion-blur="validarTotalManual(estudiante, 't1')"
                    />
                  </td>
                  <td>
                    <ion-input
                      class="central-score"
                      type="number"
                      min="0"
                      max="100"
                      inputmode="decimal"
                      :value="totalTrimestre(estudiante.notas.t2).toFixed(1)"
                      :aria-label="`Nota 2do trimestre ${estudiante.nombre}`"
                      @ionInput="actualizarTotalManual(estudiante, 't2', $event)"
                      @ion-blur="validarTotalManual(estudiante, 't2')"
                    />
                  </td>
                  <td>
                    <ion-input
                      class="central-score"
                      type="number"
                      min="0"
                      max="100"
                      inputmode="decimal"
                      :value="totalTrimestre(estudiante.notas.t3).toFixed(1)"
                      :aria-label="`Nota 3er trimestre ${estudiante.nombre}`"
                      @ionInput="actualizarTotalManual(estudiante, 't3', $event)"
                      @ion-blur="validarTotalManual(estudiante, 't3')"
                    />
                  </td>
                  <td class="annual-average">{{ promedioAnual(estudiante).toFixed(1) }}</td>
                  <td>
                    <ion-badge :class="['status-pill', promedioAnual(estudiante) >= 51 ? 'is-passed' : 'is-failed']">{{
                      promedioAnual(estudiante) >= 51 ? 'Aprobado' : 'Reprobado'
                    }}</ion-badge>
                  </td>
                  <td class="central-actions">
                    <ion-button
                      fill="clear"
                      size="small"
                      :aria-label="`Recalcular notas desde casilleros: ${estudiante.nombre}`"
                      @click="recalcularDesdeCasilleros(estudiante)"
                      ><ion-icon slot="icon-only" :icon="refreshOutline" /></ion-button
                    ><ion-button
                      fill="clear"
                      size="small"
                      class="report-action"
                      :aria-label="`Ver boletín de ${estudiante.nombre}`"
                      @click="abrirBoletin(estudiante)"
                      ><ion-icon slot="start" :icon="documentTextOutline" />Ver boletín</ion-button
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state">
            <ion-icon :icon="searchOutline" />
            <h3>No hay estudiantes para mostrar</h3>
            <p>Ajusta los filtros o inscribe una matrícula.</p>
          </div>
          <p class="table-help">
            <ion-icon :icon="informationCircleOutline" /> Editar un trimestre crea un total manual; usa el icono de
            recalcular para volver a los componentes SABER, HACER, ASISTENCIA y AUTOEVALUACIÓN.
          </p>
        </section>
      </main>

      <ion-modal :is-open="modalEstudianteAbierto" @didDismiss="cerrarFormularioCompleto">
        <ion-header
          ><ion-toolbar color="primary"
            ><ion-title>Registrar estudiante</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="cerrarFormularioCompleto">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        >
        <ion-content class="ion-padding modal-surface"
          ><p class="modal-lead">
            Los casilleros de los tres trimestres comenzarán en cero. También puedes cargar notas iniciales aquí.
          </p>
          <ion-item
            ><ion-input
              v-model="registroCompleto.nombre"
              label="Apellidos y nombres"
              label-placement="stacked"
              placeholder="Nombre completo" /></ion-item
          ><ion-item
            ><ion-input
              v-model="registroCompleto.rude"
              label="Código RUDE"
              label-placement="stacked"
              placeholder="RUDE-JP2-0013" /></ion-item
          ><ion-item
            ><ion-select v-model="registroCompleto.curso" label="Curso" label-placement="stacked"
              ><ion-select-option v-for="curso in cursos" :key="curso.nombre" :value="curso.nombre">{{
                curso.nombre
              }}</ion-select-option></ion-select
            ></ion-item
          ><ion-item
            ><ion-select v-model="registroCompleto.paralelo" label="Paralelo" label-placement="stacked"
              ><ion-select-option v-for="paralelo in paralelosBase" :key="paralelo" :value="paralelo">{{
                paralelo
              }}</ion-select-option></ion-select
            ></ion-item
          ><ion-item class="initial-toggle"
            ><ion-toggle v-model="incluirNotasIniciales">Ingresar notas iniciales ahora</ion-toggle></ion-item
          >
          <section v-if="incluirNotasIniciales" class="initial-grade-section">
            <div v-for="periodo in periodos" :key="periodo.key" class="initial-term">
              <h3>{{ periodo.label }}</h3>
              <div class="initial-components">
                <ion-item v-for="componente in componentesNota" :key="componente.key">
                  <ion-input
                    v-model.number="notasIniciales[periodo.key][componente.key]"
                    type="number"
                    min="0"
                    :max="componente.maximo"
                    inputmode="decimal"
                    :label="`${componente.label} / ${componente.maximo}`"
                    label-placement="stacked"
                    @ion-blur="limitarNotaInicial(periodo.key, componente.key, componente.maximo)"
                  />
                </ion-item>
              </div>
            </div>
          </section>
          <ion-note v-if="errorModal" color="danger">{{ errorModal }}</ion-note><ion-button
            expand="block"
            class="modal-submit"
            @click="guardarCompleto"
            ><ion-icon slot="start" :icon="checkmarkCircleOutline" />Añadir a la lista</ion-button
          ></ion-content
        >
      </ion-modal>

      <ion-modal :is-open="calculadoraAbierta" @didDismiss="cerrarCalculadora">
        <ion-header
          ><ion-toolbar color="primary"
            ><ion-title>Calculadora de casilleros</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="cerrarCalculadora">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        >
        <ion-content class="ion-padding modal-surface">
          <div v-if="estudianteCalculadora" class="calculator-content">
            <p class="modal-lead">
              {{ estudianteCalculadora.nombre }} · {{ estudianteCalculadora.curso }} · Paralelo
              {{ estudianteCalculadora.paralelo }}
            </p>
            <div class="calculator-term">
              <span>Trimestre activo</span><strong>{{ etiquetaTrimestre }}</strong>
            </div>
            <div class="subnote-grid">
              <section class="activity-card">
                <header>
                  <div>
                    <p>SABER</p>
                    <small>El promedio de las evaluaciones se expresa sobre 45 puntos.</small>
                  </div>
                  <ion-button fill="outline" size="small" @click="agregarActividad('saber')"
                    ><ion-icon slot="start" :icon="addCircleOutline" />Añadir nota</ion-button
                  >
                </header>
                <div v-if="actividadesSaber.length" class="activity-list">
                  <div v-for="(actividad, index) in actividadesSaber" :key="actividad.id" class="activity-row">
                    <ion-input
                      v-model="actividad.nombre"
                      :aria-label="`Nombre de evaluación SABER ${index + 1}`"
                      :placeholder="`Evaluación SABER ${index + 1}`"
                      @ionInput="recalcularActividades('saber')"
                    /><ion-input
                      v-model.number="actividad.nota"
                      class="activity-score"
                      type="number"
                      min="0"
                      max="45"
                      inputmode="decimal"
                      :aria-label="`Puntaje SABER ${index + 1}`"
                      @ionInput="recalcularActividades('saber')"
                      @ion-blur="validarActividad(actividad, 'saber')"
                    /><ion-button
                      fill="clear"
                      color="danger"
                      aria-label="Quitar evaluación"
                      @click="quitarActividad('saber', actividad.id)"
                      ><ion-icon slot="icon-only" :icon="trashOutline"
                    /></ion-button>
                  </div>
                </div>
                <p v-else class="empty-activities">
                  Aún no hay sub-notas. Añade actividades o conserva la nota directa.
                </p>
                <div class="activity-average">
                  <span>Promedio SABER</span><strong>{{ notaCalculadora('saber').toFixed(1) }} / 45</strong>
                </div>
              </section>
              <section class="activity-card">
                <header>
                  <div>
                    <p>HACER</p>
                    <small>El promedio de las actividades se expresa sobre 40 puntos.</small>
                  </div>
                  <ion-button fill="outline" size="small" @click="agregarActividad('hacer')"
                    ><ion-icon slot="start" :icon="addCircleOutline" />Añadir nota</ion-button
                  >
                </header>
                <div v-if="actividadesHacer.length" class="activity-list">
                  <div v-for="(actividad, index) in actividadesHacer" :key="actividad.id" class="activity-row">
                    <ion-input
                      v-model="actividad.nombre"
                      :aria-label="`Nombre de actividad HACER ${index + 1}`"
                      :placeholder="`Actividad HACER ${index + 1}`"
                      @ionInput="recalcularActividades('hacer')"
                    /><ion-input
                      v-model.number="actividad.nota"
                      class="activity-score"
                      type="number"
                      min="0"
                      max="40"
                      inputmode="decimal"
                      :aria-label="`Puntaje HACER ${index + 1}`"
                      @ionInput="recalcularActividades('hacer')"
                      @ion-blur="validarActividad(actividad, 'hacer')"
                    /><ion-button
                      fill="clear"
                      color="danger"
                      aria-label="Quitar actividad"
                      @click="quitarActividad('hacer', actividad.id)"
                      ><ion-icon slot="icon-only" :icon="trashOutline"
                    /></ion-button>
                  </div>
                </div>
                <p v-else class="empty-activities">
                  Aún no hay actividades. Añade sub-notas o conserva la nota directa.
                </p>
                <div class="activity-average">
                  <span>Promedio HACER</span><strong>{{ notaCalculadora('hacer').toFixed(1) }} / 40</strong>
                </div>
              </section>
            </div>
            <div class="calculator-totals">
              <div>
                <small>Nota {{ etiquetaTrimestre }}</small
                ><strong>{{ totalDelEstudiante(estudianteCalculadora, trimestreActivo).toFixed(1) }} / 100</strong>
              </div>
              <div>
                <small>Promedio anual</small
                ><strong>{{ promedioAnual(estudianteCalculadora).toFixed(1) }} / 100</strong>
              </div>
              <ion-badge
                :class="['status-pill', promedioAnual(estudianteCalculadora) >= 51 ? 'is-passed' : 'is-failed']"
                >{{ promedioAnual(estudianteCalculadora) >= 51 ? 'Aprobado' : 'Reprobado' }}</ion-badge
              >
            </div>
          </div>
        </ion-content>
      </ion-modal>

      <ion-modal :is-open="boletinAbierto" @didDismiss="boletinAbierto = false">
        <ion-header class="no-print"
          ><ion-toolbar color="primary"
            ><ion-title>Boletín oficial</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="boletinAbierto = false">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        >
        <ion-content class="report-surface"
          ><article v-if="estudianteReporte" class="official-report">
            <header class="report-brand">
              <div class="crest">JP<span>II</span></div>
              <div>
                <p>ESTADO PLURINACIONAL DE BOLIVIA · GESTIÓN {{ escuela.gestion }}</p>
                <h2>{{ escuela.nombre }}</h2>
                <span>{{ escuela.ubicacion }}</span>
              </div>
            </header>
            <div class="report-rule" />
            <div class="report-title">
              <span>REGISTRO ACADÉMICO OFICIAL</span>
              <h3>Boletín de calificaciones</h3>
            </div>
            <div class="student-data">
              <div>
                <small>Apellidos y nombres</small><strong>{{ estudianteReporte.nombre }}</strong>
              </div>
              <div>
                <small>Código RUDE</small><strong>{{ estudianteReporte.rude }}</strong>
              </div>
              <div>
                <small>Curso</small><strong>{{ estudianteReporte.curso }}</strong>
              </div>
              <div>
                <small>Paralelo</small><strong>{{ estudianteReporte.paralelo }}</strong>
              </div>
            </div>
            <div v-for="(periodo, index) in periodos" :key="periodo.key" class="term-report">
              <h4>{{ periodo.label }}</h4>
              <table>
                <thead>
                  <tr>
                    <th>Componente</th>
                    <th>Puntaje máximo</th>
                    <th>Calificación</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>SABER</td>
                    <td>45</td>
                    <td>{{ valorComponente(estudianteReporte.notas[periodo.key], 'saber').toFixed(1) }}</td>
                  </tr>
                  <tr
                    v-for="actividad in estudianteReporte.notas[periodo.key].actividadesSaber ?? []"
                    :key="`saber-${actividad.id}`"
                    class="subnote-report-row"
                  >
                    <td>↳ {{ actividad.nombre }}</td>
                    <td>Incluida en promedio</td>
                    <td>{{ actividad.nota.toFixed(1) }}</td>
                  </tr>
                  <tr>
                    <td>HACER</td>
                    <td>40</td>
                    <td>{{ valorComponente(estudianteReporte.notas[periodo.key], 'hacer').toFixed(1) }}</td>
                  </tr>
                  <tr
                    v-for="actividad in estudianteReporte.notas[periodo.key].actividadesHacer ?? []"
                    :key="`hacer-${actividad.id}`"
                    class="subnote-report-row"
                  >
                    <td>↳ {{ actividad.nombre }}</td>
                    <td>Incluida en promedio</td>
                    <td>{{ actividad.nota.toFixed(1) }}</td>
                  </tr>
                  <tr>
                    <td>ASISTENCIA / SER</td>
                    <td>10</td>
                    <td>{{ estudianteReporte.notas[periodo.key].asistencia }}</td>
                  </tr>
                  <tr>
                    <td>AUTOEVALUACIÓN</td>
                    <td>5</td>
                    <td>{{ estudianteReporte.notas[periodo.key].autoevaluacion }}</td>
                  </tr>
                  <tr class="term-sum">
                    <th>Total {{ periodo.label }}</th>
                    <th>100</th>
                    <th>{{ totalTrimestre(estudianteReporte.notas[periodo.key]).toFixed(1) }}</th>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="annual-summary">
              <div>
                <small>Promedio anual</small><strong>{{ promedioAnual(estudianteReporte).toFixed(2) }} / 100</strong>
              </div>
              <ion-badge :class="['status-pill', promedioAnual(estudianteReporte) >= 51 ? 'is-passed' : 'is-failed']">{{
                promedioAnual(estudianteReporte) >= 51 ? 'Aprobado' : 'Reprobado'
              }}</ion-badge>
            </div>
            <div class="signature-area">
              <div class="seal"><span>SELLO</span><small>DIRECCIÓN</small></div>
              <div class="signature-line"><span>Firma del Docente</span></div>
              <div class="signature-line"><span>Firma de Dirección</span></div>
            </div>
            <p class="issue-date">Emitido el {{ fechaEmision }}</p>
            <ion-button class="no-print print-button" expand="block" @click="imprimir"
              ><ion-icon slot="start" :icon="printOutline" />Imprimir / Guardar PDF</ion-button
            >
          </article></ion-content
        >
      </ion-modal>

      <ion-modal :is-open="reporteGeneralAbierto" @didDismiss="reporteGeneralAbierto = false">
        <ion-header class="no-print"
          ><ion-toolbar color="primary"
            ><ion-title>Reporte de curso y paralelo</ion-title
            ><ion-buttons slot="end"
              ><ion-button @click="reporteGeneralAbierto = false">Cerrar</ion-button></ion-buttons
            ></ion-toolbar
          ></ion-header
        >
        <ion-content class="report-surface"
          ><article class="official-report general-report">
            <header class="report-brand">
              <div class="crest">JP<span>II</span></div>
              <div>
                <p>REGISTRO PEDAGÓGICO · GESTIÓN {{ escuela.gestion }}</p>
                <h2>{{ escuela.nombre }}</h2>
                <span>{{ escuela.ubicacion }}</span>
              </div>
            </header>
            <div class="report-rule" />
            <div class="report-title">
              <span>RESUMEN DE RENDIMIENTO</span>
              <h3>{{ etiquetaGrupo }}</h3>
            </div>
            <div class="general-stats">
              <div>
                <small>Total estudiantes</small><strong>{{ estudiantesDelGrupo.length }}</strong>
              </div>
              <div>
                <small>Aprobados</small><strong class="success-text">{{ aprobadosGrupo }}</strong>
              </div>
              <div>
                <small>Reprobados</small
                ><strong class="danger-text">{{ estudiantesDelGrupo.length - aprobadosGrupo }}</strong>
              </div>
              <div>
                <small>Promedio general</small><strong>{{ mediaGrupo.toFixed(2) }}</strong>
              </div>
            </div>
            <table class="general-table">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>RUDE</th>
                  <th>Apellidos y nombres</th>
                  <th>Curso</th>
                  <th>Par.</th>
                  <th>T1</th>
                  <th>T2</th>
                  <th>T3</th>
                  <th>Promedio anual</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(estudiante, index) in estudiantesDelGrupo" :key="estudiante.id">
                  <td>{{ index + 1 }}</td>
                  <td>{{ estudiante.rude }}</td>
                  <td>{{ estudiante.nombre }}</td>
                  <td>{{ estudiante.curso }}</td>
                  <td>{{ estudiante.paralelo }}</td>
                  <td>{{ totalTrimestre(estudiante.notas.t1).toFixed(1) }}</td>
                  <td>{{ totalTrimestre(estudiante.notas.t2).toFixed(1) }}</td>
                  <td>{{ totalTrimestre(estudiante.notas.t3).toFixed(1) }}</td>
                  <td>{{ promedioAnual(estudiante).toFixed(1) }}</td>
                  <td>{{ promedioAnual(estudiante) >= 51 ? 'Aprobado' : 'Reprobado' }}</td>
                </tr>
              </tbody>
            </table>
            <p class="issue-date">Emitido el {{ fechaEmision }}</p>
            <ion-button class="no-print print-button" expand="block" @click="imprimir"
              ><ion-icon slot="start" :icon="printOutline" />Imprimir planilla / Guardar PDF</ion-button
            >
          </article></ion-content
        >
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonModal,
  IonNote,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/vue';
import {
  addCircleOutline,
  alertCircleOutline,
  calculatorOutline,
  checkmarkCircleOutline,
  createOutline,
  documentTextOutline,
  informationCircleOutline,
  peopleOutline,
  personAddOutline,
  printOutline,
  refreshOutline,
  schoolOutline,
  searchOutline,
  statsChartOutline,
  trashOutline,
} from 'ionicons/icons';
import {
  cursos,
  cursosNombres,
  estudiantes,
  escuela,
  maximosNota,
  paralelosBase,
  promedioAnual,
  siguienteId,
  totalTrimestre,
  valorComponente,
  type ActividadEvaluacion,
  type ComponenteNota,
  type Estudiante,
  type NotasTrimestre,
  type Trimestre,
} from '@/data/escuelaData';

const periodos: { key: Trimestre; label: string }[] = [
  { key: 't1', label: '1er Trimestre' },
  { key: 't2', label: '2do Trimestre' },
  { key: 't3', label: '3er Trimestre' },
];
type GrupoActividad = 'saber' | 'hacer';
const componentesNota: { key: ComponenteNota; label: string; maximo: number }[] = [
  { key: 'saber', label: 'SABER', maximo: maximosNota.saber },
  { key: 'hacer', label: 'HACER', maximo: maximosNota.hacer },
  { key: 'asistencia', label: 'ASISTENCIA / SER', maximo: maximosNota.asistencia },
  { key: 'autoevaluacion', label: 'AUTOEVALUACIÓN', maximo: maximosNota.autoevaluacion },
];
const trimestreActivo = ref<Trimestre>('t1');
const vistaActiva = ref<'trimestre' | 'centralizador'>('trimestre');
const cursoFiltro = ref('Todos');
const paraleloFiltro = ref('Todos');
const busqueda = ref('');
const modalEstudianteAbierto = ref(false);
const calculadoraAbierta = ref(false);
const boletinAbierto = ref(false);
const reporteGeneralAbierto = ref(false);
const estudianteReporte = ref<Estudiante | null>(null);
const estudianteCalculadora = ref<Estudiante | null>(null);
const errorRegistro = ref('');
const errorModal = ref('');
const incluirNotasIniciales = ref(false);
const notasIniciales = reactive<Record<Trimestre, NotasTrimestre>>({
  t1: { saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0 },
  t2: { saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0 },
  t3: { saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0 },
});
const cursoInicial = cursosNombres[0] ?? '1ro de Secundaria';
const registroRapido = reactive({ nombre: '', rude: '', curso: cursoInicial, paralelo: 'A' });
const registroCompleto = reactive({ nombre: '', rude: '', curso: cursoInicial, paralelo: 'A' });

const etiquetaTrimestre = computed(
  () => periodos.find((periodo) => periodo.key === trimestreActivo.value)?.label ?? 'Trimestre',
);
const estudiantesFiltrados = computed(() =>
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
const estudiantesDelGrupo = computed(() =>
  estudiantes
    .filter(
      (estudiante) =>
        (cursoFiltro.value === 'Todos' || estudiante.curso === cursoFiltro.value) &&
        (paraleloFiltro.value === 'Todos' || estudiante.paralelo === paraleloFiltro.value),
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
);
const aprobados = computed(
  () => estudiantesFiltrados.value.filter((estudiante) => promedioAnual(estudiante) >= 51).length,
);
const aprobadosGrupo = computed(
  () => estudiantesDelGrupo.value.filter((estudiante) => promedioAnual(estudiante) >= 51).length,
);
const promedioGrupo = computed(() =>
  estudiantesFiltrados.value.length
    ? estudiantesFiltrados.value.reduce((suma, estudiante) => suma + promedioAnual(estudiante), 0) /
      estudiantesFiltrados.value.length
    : 0,
);
const mediaGrupo = computed(() =>
  estudiantesDelGrupo.value.length
    ? estudiantesDelGrupo.value.reduce((suma, estudiante) => suma + promedioAnual(estudiante), 0) /
      estudiantesDelGrupo.value.length
    : 0,
);
const etiquetaGrupo = computed(
  () =>
    `${cursoFiltro.value === 'Todos' ? 'Todos los cursos' : cursoFiltro.value} · ${paraleloFiltro.value === 'Todos' ? 'Todos los paralelos' : `Paralelo ${paraleloFiltro.value}`}`,
);
const fechaEmision = new Intl.DateTimeFormat('es-BO', { dateStyle: 'long' }).format(new Date());
const actividadesSaber = computed(
  () => estudianteCalculadora.value?.notas[trimestreActivo.value].actividadesSaber ?? [],
);
const actividadesHacer = computed(
  () => estudianteCalculadora.value?.notas[trimestreActivo.value].actividadesHacer ?? [],
);

function validarNota(estudiante: Estudiante, componente: ComponenteNota, maximo: number): void {
  const nota = estudiante.notas[trimestreActivo.value];
  nota[componente] = Math.max(0, Math.min(maximo, Number(nota[componente]) || 0));
  nota.notaManual = null;
}
function moverSiguiente(evento: KeyboardEvent, id: number, componente: ComponenteNota): void {
  const actual = evento.currentTarget as HTMLElement;
  const idActual = actual.dataset.studentId ?? String(id);
  const index = estudiantesFiltrados.value.findIndex((estudiante) => String(estudiante.id) === idActual);
  const siguiente = estudiantesFiltrados.value[index + 1];
  if (!siguiente) return;
  evento.preventDefault();
  const siguienteInput = document.querySelector<HTMLElement & { setFocus?: () => Promise<void> }>(
    `ion-input[data-student-id="${siguiente.id}"][data-component="${componente}"]`,
  );
  if (siguienteInput?.setFocus) void siguienteInput.setFocus();
  else siguienteInput?.focus();
}
function crearEstudiante(
  nombre: string,
  rude: string,
  curso: string,
  paralelo: string,
  notasInicio?: Record<Trimestre, NotasTrimestre>,
): boolean {
  const nombreLimpio = nombre.trim();
  const rudeLimpio = rude.trim();
  if (!nombreLimpio || !rudeLimpio) return false;
  if (estudiantes.some((estudiante) => estudiante.rude.toLocaleLowerCase() === rudeLimpio.toLocaleLowerCase()))
    return false;
  const copiarNota = (nota: NotasTrimestre): NotasTrimestre => ({
    saber: limitarPuntaje(nota.saber, maximosNota.saber),
    hacer: limitarPuntaje(nota.hacer, maximosNota.hacer),
    asistencia: limitarPuntaje(nota.asistencia, maximosNota.asistencia),
    autoevaluacion: limitarPuntaje(nota.autoevaluacion, maximosNota.autoevaluacion),
  });
  const cero = (): NotasTrimestre => ({ saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0 });
  estudiantes.push({
    id: siguienteId(estudiantes),
    nombre: nombreLimpio,
    rude: rudeLimpio,
    curso,
    paralelo,
    notas: notasInicio
      ? { t1: copiarNota(notasInicio.t1), t2: copiarNota(notasInicio.t2), t3: copiarNota(notasInicio.t3) }
      : { t1: cero(), t2: cero(), t3: cero() },
  });
  return true;
}
function agregarRapido(): void {
  if (!registroRapido.nombre.trim() || !registroRapido.rude.trim()) {
    errorRegistro.value = 'Escribe apellidos, nombres y código RUDE.';
    return;
  }
  if (!crearEstudiante(registroRapido.nombre, registroRapido.rude, registroRapido.curso, registroRapido.paralelo)) {
    errorRegistro.value = 'El código RUDE ya existe. Revisa la matrícula ingresada.';
    return;
  }
  cursoFiltro.value = registroRapido.curso;
  paraleloFiltro.value = registroRapido.paralelo;
  busqueda.value = '';
  registroRapido.nombre = '';
  registroRapido.rude = '';
  errorRegistro.value = '';
}
function guardarCompleto(): void {
  if (!registroCompleto.nombre.trim() || !registroCompleto.rude.trim()) {
    errorModal.value = 'Completa el nombre y el código RUDE.';
    return;
  }
  if (
    !crearEstudiante(
      registroCompleto.nombre,
      registroCompleto.rude,
      registroCompleto.curso,
      registroCompleto.paralelo,
      incluirNotasIniciales.value ? notasIniciales : undefined,
    )
  ) {
    errorModal.value = 'El código RUDE ya existe. Revisa la matrícula ingresada.';
    return;
  }
  cursoFiltro.value = registroCompleto.curso;
  paraleloFiltro.value = registroCompleto.paralelo;
  busqueda.value = '';
  registroCompleto.nombre = '';
  registroCompleto.rude = '';
  errorModal.value = '';
  cerrarFormularioCompleto();
}
function abrirFormularioCompleto(): void {
  registroCompleto.nombre = registroRapido.nombre;
  registroCompleto.rude = registroRapido.rude;
  registroCompleto.curso = registroRapido.curso;
  registroCompleto.paralelo = registroRapido.paralelo;
  incluirNotasIniciales.value = false;
  reiniciarNotasIniciales();
  errorModal.value = '';
  modalEstudianteAbierto.value = true;
}
function cerrarFormularioCompleto(): void {
  modalEstudianteAbierto.value = false;
  registroCompleto.nombre = '';
  registroCompleto.rude = '';
  incluirNotasIniciales.value = false;
  reiniciarNotasIniciales();
  errorModal.value = '';
}
function reiniciarNotasIniciales(): void {
  for (const periodo of periodos) {
    Object.assign(notasIniciales[periodo.key], { saber: 0, hacer: 0, asistencia: 0, autoevaluacion: 0 });
  }
}
function limitarPuntaje(valor: unknown, maximo: number): number {
  return Math.max(0, Math.min(maximo, Number(valor) || 0));
}
function limitarNotaInicial(periodo: Trimestre, componente: ComponenteNota, maximo: number): void {
  notasIniciales[periodo][componente] = limitarPuntaje(notasIniciales[periodo][componente], maximo);
}
function usarNotaDirecta(estudiante: Estudiante, grupo: GrupoActividad): void {
  const nota = estudiante.notas[trimestreActivo.value];
  nota.notaManual = null;
  if (grupo === 'saber') nota.actividadesSaber = [];
  else nota.actividadesHacer = [];
}
function quitarNotaManual(estudiante: Estudiante): void {
  estudiante.notas[trimestreActivo.value].notaManual = null;
}
function abrirCalculadora(estudiante: Estudiante): void {
  const nota = estudiante.notas[trimestreActivo.value];
  nota.actividadesSaber ??= [];
  nota.actividadesHacer ??= [];
  estudianteCalculadora.value = estudiante;
  recalcularActividades('saber');
  recalcularActividades('hacer');
  calculadoraAbierta.value = true;
}
function cerrarCalculadora(): void {
  recalcularActividades('saber');
  recalcularActividades('hacer');
  calculadoraAbierta.value = false;
  estudianteCalculadora.value = null;
}
function listaActividades(grupo: GrupoActividad): ActividadEvaluacion[] {
  if (!estudianteCalculadora.value) return [];
  const nota = estudianteCalculadora.value.notas[trimestreActivo.value];
  return grupo === 'saber' ? (nota.actividadesSaber ??= []) : (nota.actividadesHacer ??= []);
}
function notaCalculadora(grupo: GrupoActividad): number {
  if (!estudianteCalculadora.value) return 0;
  return valorComponente(estudianteCalculadora.value.notas[trimestreActivo.value], grupo);
}
function recalcularActividades(grupo: GrupoActividad): void {
  if (!estudianteCalculadora.value) return;
  const nota = estudianteCalculadora.value.notas[trimestreActivo.value];
  nota.notaManual = null;
  if (grupo === 'saber') nota.saber = valorComponente(nota, 'saber');
  else nota.hacer = valorComponente(nota, 'hacer');
}
function agregarActividad(grupo: GrupoActividad): void {
  const actividades = listaActividades(grupo);
  const siguiente = Math.max(0, ...actividades.map((actividad) => actividad.id)) + 1;
  actividades.push({
    id: siguiente,
    nombre: `${grupo === 'saber' ? 'Evaluación SABER' : 'Actividad HACER'} ${actividades.length + 1}`,
    nota: 0,
  });
  recalcularActividades(grupo);
}
function validarActividad(actividad: ActividadEvaluacion, grupo: GrupoActividad): void {
  actividad.nota = limitarPuntaje(actividad.nota, maximosNota[grupo]);
  recalcularActividades(grupo);
}
function quitarActividad(grupo: GrupoActividad, id: number): void {
  const actividades = listaActividades(grupo);
  const index = actividades.findIndex((actividad) => actividad.id === id);
  if (index >= 0) actividades.splice(index, 1);
  recalcularActividades(grupo);
}
function totalDelEstudiante(estudiante: Estudiante, periodo: Trimestre): number {
  return totalTrimestre(estudiante.notas[periodo]);
}
function actualizarTotalManual(estudiante: Estudiante, periodo: Trimestre, evento: Event): void {
  const value = (evento as CustomEvent<{ value?: string | number | null }>).detail?.value;
  estudiante.notas[periodo].notaManual = limitarPuntaje(value, 100);
}
function validarTotalManual(estudiante: Estudiante, periodo: Trimestre): void {
  const nota = estudiante.notas[periodo];
  nota.notaManual = limitarPuntaje(nota.notaManual ?? totalTrimestre(nota), 100);
}
function recalcularDesdeCasilleros(estudiante: Estudiante): void {
  estudiante.notas.t1.notaManual = null;
  estudiante.notas.t2.notaManual = null;
  estudiante.notas.t3.notaManual = null;
}
function abrirBoletin(estudiante: Estudiante): void {
  estudianteReporte.value = estudiante;
  boletinAbierto.value = true;
}
function imprimir(): void {
  window.print();
}
</script>

<style scoped>
.page-bg {
  --background: #f4f6f9;
}
.workspace {
  max-width: 1600px;
  margin: 0 auto;
  padding: 26px clamp(12px, 3vw, 40px) 44px;
}
.page-heading {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}
.heading-icon,
.quick-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: #dbeafe;
  color: #1e3a8a;
  font-size: 27px;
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
  font-size: clamp(24px, 3.2vw, 33px);
}
.page-heading p:last-child {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 12px;
}
.grade-controls,
.quick-entry,
.roster-card {
  padding: 18px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 25px -20px rgba(15, 23, 42, 0.24);
}
.control-heading,
.roster-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.control-heading h2,
.roster-heading h2,
.quick-title h2 {
  margin: 0;
  color: #1e293b;
  font-size: 18px;
}
.control-heading ion-button,
.quick-add,
.modal-submit,
.print-button {
  --border-radius: 10px;
  --box-shadow: none;
  font-weight: 650;
}
.term-segment {
  margin: 15px 0;
  padding: 4px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #f8fafc;
}
.term-segment ion-segment-button {
  --border-radius: 9px;
  --color: #64748b;
  --color-checked: #1e3a8a;
  --indicator-color: #dbeafe;
  --indicator-box-shadow: none;
  min-height: 42px;
  font-weight: 650;
}
.view-switch {
  margin: 14px 0;
  padding: 4px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
}
.view-switch ion-segment-button {
  --border-radius: 9px;
  --color: #64748b;
  --color-checked: #1e3a8a;
  --indicator-color: #dbeafe;
  --indicator-box-shadow: none;
  min-height: 44px;
  font-weight: 650;
}
.filter-grid {
  display: grid;
  grid-template-columns: 1fr 1fr minmax(220px, 1.5fr);
  gap: 10px;
}
.filter-grid ion-item,
.quick-fields ion-input,
.quick-fields ion-select {
  --background: #f8fafc;
  --border-radius: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
}
.filter-grid ion-searchbar {
  padding: 0;
  --background: #f8fafc;
  --border-radius: 10px;
}
.quick-entry {
  margin-top: 14px;
}
.quick-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.quick-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  font-size: 20px;
}
.quick-title h2 {
  font-size: 16px;
}
.quick-title p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 11px;
}
.quick-fields {
  display: grid;
  grid-template-columns: minmax(220px, 1.6fr) minmax(150px, 1fr) minmax(110px, 0.6fr) minmax(170px, 1fr) auto auto;
  gap: 8px;
  align-items: center;
}
.quick-fields ion-input,
.quick-fields ion-select {
  min-height: 52px;
  padding-inline: 10px;
}
.quick-add {
  min-height: 46px;
  margin: 0;
  white-space: nowrap;
}
.full-form {
  margin: 0;
  --border-radius: 10px;
  --color: #1e3a8a;
  font-size: 11px;
  white-space: nowrap;
}
.entry-error {
  display: block;
  margin-top: 10px;
}
.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin: 14px 0;
}
.summary-grid > div {
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: center;
  gap: 7px;
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 13px;
  background: #fff;
}
.summary-grid ion-icon {
  color: #3b82f6;
  font-size: 20px;
}
.summary-grid span {
  color: #64748b;
  font-size: 11px;
}
.summary-grid strong {
  color: #1e293b;
  font-size: 17px;
}
.roster-card {
  padding: 18px;
}
.roster-heading {
  margin-bottom: 15px;
}
.roster-heading h2 {
  font-size: 19px;
}
.roster-heading > div > p:last-child {
  margin: 5px 0 0;
  color: #64748b;
  font-size: 11px;
}
.approval-note {
  --background: #eff6ff;
  --color: #1e40af;
  border-radius: 999px;
  padding: 7px 10px;
  font-size: 10px;
}
.table-scroll {
  overflow: auto;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.grade-table {
  width: 100%;
  min-width: 1450px;
  border-collapse: separate;
  border-spacing: 0;
  color: #475569;
  font-size: 11px;
}
.grade-table th {
  padding: 11px 9px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.05em;
  text-align: left;
  white-space: nowrap;
}
.grade-table th small {
  color: #94a3b8;
  font-size: 9px;
  letter-spacing: 0;
}
.grade-table td {
  padding: 8px;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}
.grade-table tbody tr {
  transition: background-color 140ms ease;
}
.grade-table tbody tr:hover {
  background: #f8fafc;
}
.number-heading,
.number-cell {
  text-align: center !important;
}
.number-cell {
  color: #94a3b8;
  font-weight: 700;
}
.rude-code {
  color: #475569;
  font-size: 10px;
  font-weight: 700;
}
.student-name {
  min-width: 210px;
  color: #1e293b;
  font-weight: 650;
}
.parallel-badge {
  display: inline-grid;
  place-items: center;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  background: #dbeafe;
  color: #1e3a8a;
  font-weight: 750;
}
.score-input {
  width: 58px;
  min-height: 36px;
  --background: #f8fafc;
  --highlight-color-focused: #3b82f6;
  --border-radius: 8px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #1e293b;
  transition:
    border-color 140ms,
    background-color 140ms;
}
.score-input:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.13);
}
.score-input::part(native) {
  padding: 0 5px;
  text-align: center;
}
.score-input.score-low {
  --background: #fff1f2;
  border-color: #fecdd3;
  color: #b91c1c;
}
.score-input.score-low::part(native) {
  color: #b91c1c;
}
.term-total {
  color: #1e3a8a;
  font-weight: 800;
}
.annual-average {
  color: #1e293b;
  font-size: 13px;
  font-weight: 800;
}
.status-pill {
  border-radius: 999px;
  padding: 6px 9px;
  font-size: 10px;
  font-weight: 750;
}
.is-passed {
  --background: #d1fae5;
  --color: #047857;
}
.is-failed {
  --background: #fee2e2;
  --color: #b91c1c;
}
.report-action {
  --border-radius: 9px;
  --color: #1e3a8a;
  --box-shadow: none;
  font-size: 10px;
}
.table-help {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 11px 0 0;
  color: #64748b;
  font-size: 10px;
}
.empty-state {
  padding: 35px 15px;
  color: #64748b;
  text-align: center;
}
.empty-state ion-icon {
  color: #94a3b8;
  font-size: 34px;
}
.empty-state h3 {
  color: #1e293b;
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
  font-size: 13px;
}
.modal-submit {
  margin-top: 15px;
}
.report-surface {
  --background: #e9eef5;
}
.official-report {
  max-width: 850px;
  margin: 20px auto;
  padding: 48px;
  border: 1px solid #cbd5e1;
  border-top: 8px solid #1e3a8a;
  outline: 3px double #cbd5e1;
  outline-offset: -11px;
  background: #fff;
  box-shadow: 0 18px 42px -22px rgba(15, 23, 42, 0.28);
  color: #1e293b;
}
.report-brand {
  display: flex;
  align-items: center;
  gap: 15px;
  padding-bottom: 17px;
  border-bottom: 1px solid #e2e8f0;
}
.crest {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 58px;
  height: 58px;
  border: 2px solid #1e3a8a;
  border-radius: 50%;
  color: #1e3a8a;
  font-family: Georgia, serif;
  font-size: 20px;
  font-weight: 800;
}
.crest span {
  margin-top: -4px;
  font-size: 12px;
  letter-spacing: 0.08em;
}
.report-brand p {
  margin: 0 0 4px;
  color: #1e3a8a;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.12em;
}
.report-brand h2 {
  margin: 0 0 4px;
  color: #1e293b;
  font-size: 19px;
}
.report-brand span {
  color: #64748b;
  font-size: 10px;
}
.report-rule {
  height: 3px;
  margin: 18px 0;
  background: linear-gradient(90deg, #1e3a8a, #3b82f6 65%, #bfdbfe);
}
.report-title {
  margin: 19px 0;
}
.report-title span {
  color: #64748b;
  font-size: 9px;
  font-weight: 750;
  letter-spacing: 0.13em;
}
.report-title h3 {
  margin: 5px 0 0;
  color: #1e293b;
  font-size: 21px;
}
.student-data {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 0.5fr;
  gap: 12px;
  padding: 15px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
}
.student-data div {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.student-data small,
.annual-summary small,
.general-stats small {
  color: #64748b;
  font-size: 9px;
}
.student-data strong {
  color: #1e293b;
  font-size: 11px;
}
.term-report {
  margin-top: 18px;
}
.term-report h4 {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid #e2e8f0;
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 12px;
}
.term-report table,
.general-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 10px;
}
.term-report th,
.term-report td,
.general-table th,
.general-table td {
  padding: 8px;
  border: 1px solid #e2e8f0;
  text-align: left;
}
.term-report thead,
.general-table thead {
  background: #f8fafc;
  color: #475569;
}
.term-report tbody tr:nth-child(even),
.general-table tbody tr:nth-child(even) {
  background: #f8fafc;
}
.subnote-report-row {
  color: #64748b;
  font-size: 9px;
}
.subnote-report-row td:first-child {
  padding-left: 17px;
}
.term-report th:last-child,
.term-report td:last-child {
  text-align: right;
}
.term-sum {
  background: #eff6ff !important;
  color: #1e3a8a;
}
.annual-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 19px;
  padding: 14px 16px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  background: #eff6ff;
}
.annual-summary div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.annual-summary strong {
  color: #1e3a8a;
  font-size: 19px;
}
.signature-area {
  display: grid;
  grid-template-columns: 110px 1fr 1fr;
  align-items: end;
  gap: 20px;
  margin-top: 45px;
}
.seal {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  border: 1px dashed #94a3b8;
  border-radius: 50%;
  color: #94a3b8;
  font-size: 10px;
  letter-spacing: 0.08em;
}
.seal small {
  margin-top: 3px;
  font-size: 8px;
}
.signature-line {
  display: flex;
  justify-content: center;
  min-height: 39px;
  border-bottom: 1px solid #64748b;
  color: #64748b;
  font-size: 9px;
}
.issue-date {
  margin: 18px 0 0;
  color: #64748b;
  font-size: 9px;
  text-align: right;
}
.print-button {
  max-width: 320px;
  margin: 18px auto 0;
}
.general-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 9px;
  margin-bottom: 18px;
}
.general-stats div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #f8fafc;
}
.general-stats strong {
  color: #1e293b;
  font-size: 18px;
}
.general-stats .success-text {
  color: #047857;
}
.general-stats .danger-text {
  color: #b91c1c;
}
.initial-toggle {
  --background: #eff6ff;
  --border-radius: 10px;
  margin-top: 12px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  color: #1e3a8a;
}
.initial-grade-section {
  display: grid;
  gap: 10px;
  margin: 12px 0;
}
.initial-term {
  padding: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  background: #fff;
}
.initial-term h3 {
  margin: 0 0 9px;
  color: #1e3a8a;
  font-size: 13px;
}
.initial-components {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 7px;
}
.initial-components ion-item {
  --background: #f8fafc;
  --border-radius: 8px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
.calculator-term {
  display: flex;
  justify-content: space-between;
  margin-bottom: 13px;
  padding: 11px 13px;
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 12px;
}
.subnote-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.activity-card {
  padding: 14px;
  border: 1px solid #e2e8f0;
  border-radius: 13px;
  background: #fff;
}
.activity-card > header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}
.activity-card > header p {
  margin: 0 0 4px;
  color: #1e3a8a;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: 0.06em;
}
.activity-card > header small {
  color: #64748b;
  font-size: 10px;
}
.activity-card > header ion-button,
.activity-row ion-button {
  --border-radius: 9px;
  --box-shadow: none;
  margin: 0;
  font-size: 10px;
}
.activity-list {
  display: grid;
  gap: 7px;
}
.activity-row {
  display: grid;
  grid-template-columns: minmax(90px, 1fr) 82px 32px;
  align-items: center;
  gap: 5px;
}
.activity-row ion-input {
  --background: #f8fafc;
  --border-radius: 8px;
  min-height: 39px;
  padding-inline: 7px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #1e293b;
  font-size: 11px;
}
.activity-row .activity-score::part(native) {
  text-align: center;
}
.empty-activities {
  min-height: 43px;
  margin: 0;
  color: #64748b;
  font-size: 11px;
}
.activity-average {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 11px;
}
.activity-average strong {
  color: #1e3a8a;
  font-size: 13px;
}
.calculator-totals {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  padding: 13px;
  border: 1px solid #e2e8f0;
  border-radius: 11px;
  background: #f8fafc;
}
.calculator-totals div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.calculator-totals small {
  color: #64748b;
  font-size: 9px;
}
.calculator-totals strong {
  color: #1e293b;
  font-size: 16px;
}
.calculator-totals .status-pill {
  border-radius: 999px;
}
.general-table {
  min-width: 850px;
}
.centralizer-table {
  min-width: 1180px;
}
.central-score {
  width: 75px;
  min-height: 36px;
  --background: #f8fafc;
  --highlight-color-focused: #3b82f6;
  --border-radius: 8px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #1e293b;
}
.central-score::part(native) {
  text-align: center;
}
.central-actions {
  display: flex;
  align-items: center;
}
.central-actions ion-button {
  --border-radius: 9px;
  --box-shadow: none;
  margin: 0;
}
.general-report {
  overflow-x: auto;
}
@media (max-width: 1100px) {
  .quick-fields {
    grid-template-columns: 1fr 1fr 1fr;
  }
  .quick-add,
  .full-form {
    width: 100%;
  }
}
@media (max-width: 760px) {
  .summary-grid {
    grid-template-columns: 1fr 1fr;
  }
  .filter-grid {
    grid-template-columns: 1fr 1fr;
  }
  .filter-grid ion-searchbar {
    grid-column: span 2;
  }
  .student-data {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 560px) {
  .workspace {
    padding: 17px 11px 30px;
  }
  .page-heading {
    align-items: flex-start;
  }
  .heading-icon {
    width: 47px;
    height: 47px;
    font-size: 22px;
  }
  .grade-controls,
  .quick-entry,
  .roster-card {
    padding: 12px;
  }
  .control-heading,
  .roster-heading {
    align-items: flex-start;
    flex-direction: column;
  }
  .control-heading ion-button {
    width: 100%;
    margin: 0;
  }
  .term-segment ion-label {
    font-size: 10px;
  }
  .view-switch ion-label {
    font-size: 10px;
  }
  .quick-fields {
    grid-template-columns: 1fr 1fr;
  }
  .quick-fields > :first-child,
  .quick-fields > :nth-child(4),
  .quick-add,
  .full-form {
    grid-column: span 2;
  }
  .summary-grid > div {
    grid-template-columns: 22px 1fr auto;
    gap: 5px;
    padding: 10px 8px;
  }
  .summary-grid span {
    font-size: 9px;
  }
  .summary-grid strong {
    font-size: 15px;
  }
  .approval-note {
    align-self: flex-start;
  }
  .official-report {
    margin: 9px;
    padding: 32px 19px;
  }
  .report-brand h2 {
    font-size: 16px;
  }
  .report-title h3 {
    font-size: 18px;
  }
  .signature-area {
    grid-template-columns: 1fr 1fr;
    gap: 17px;
  }
  .seal {
    grid-column: span 2;
    justify-self: center;
    width: 72px;
    height: 72px;
  }
  .general-stats {
    grid-template-columns: 1fr 1fr;
  }
  .initial-components {
    grid-template-columns: 1fr 1fr;
  }
  .subnote-grid {
    grid-template-columns: 1fr;
  }
  .calculator-totals {
    grid-template-columns: 1fr 1fr;
  }
  .calculator-totals .status-pill {
    grid-column: span 2;
    justify-self: start;
  }
}
@media print {
  :global(body *) {
    visibility: hidden;
  }
  .official-report,
  :global(.official-report *) {
    visibility: visible;
  }
  .official-report {
    position: absolute;
    inset: 0 auto auto 0;
    width: 100%;
    max-width: none;
    margin: 0;
    padding: 12mm;
    border-radius: 0;
    outline: 0;
    box-shadow: none;
  }
  .no-print {
    display: none !important;
  }
  .report-surface {
    overflow: visible !important;
  }
}
</style>
