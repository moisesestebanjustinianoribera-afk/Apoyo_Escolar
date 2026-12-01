import { reactive, watch } from 'vue';

const STORAGE_KEY = 'juan-pablo-ii-sistema-academico-v1';
type DatosPersistidos = Record<string, unknown>;
function leerDatosPersistidos(): DatosPersistidos {
  if (typeof localStorage === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as DatosPersistidos;
  } catch {
    return {};
  }
}
const datosPersistidos = leerDatosPersistidos();
function restaurar<T>(clave: string, respaldo: T): T {
  return (datosPersistidos[clave] as T | undefined) ?? respaldo;
}

export type Trimestre = 't1' | 't2' | 't3';
export type ComponenteNota = 'saber' | 'hacer' | 'asistencia' | 'autoevaluacion';
export type EstadoAsistencia = 'P' | 'F' | 'R' | 'L';
export type RolUsuario = 'Director' | 'Profesor' | 'Secretario' | 'Administrador';

export interface NotasTrimestre {
  saber: number;
  hacer: number;
  asistencia: number;
  autoevaluacion: number;
  notaManual?: number | null;
  actividadesSaber?: ActividadEvaluacion[];
  actividadesHacer?: ActividadEvaluacion[];
}
export interface ActividadEvaluacion {
  id: number;
  nombre: string;
  nota: number;
}
export interface Estudiante {
  id: number;
  nombre: string;
  rude: string;
  curso: string;
  paralelo: string;
  notas: Record<Trimestre, NotasTrimestre>;
}
export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  materia: string;
  activo: boolean;
}
export interface Curso {
  nombre: string;
  paralelos: string[];
  tutor: string;
}
export interface TemaAvanzado {
  id: number;
  curso: string;
  paralelo: string;
  fecha: string;
  tema: string;
  tareas: string;
  observaciones: string;
}
export interface RegistroAsistencia {
  id: string;
  fecha: string;
  curso: string;
  paralelo: string;
  registros: { estudianteId: number; nombre: string; estado: EstadoAsistencia }[];
}

export const nombreInstitucion = 'Unidad Educativa "Juan Pablo II"';
export const ubicacionInstitucion = 'Santa Cruz - Bolivia | Warnes - Satélite Norte, UV 5';
export const cursosNombres = [
  '1ro de Secundaria',
  '2do de Secundaria',
  '3ro de Secundaria',
  '4to de Secundaria',
  '5to de Secundaria',
  '6to de Secundaria',
];
export const paralelosBase = ['A', 'B', 'C', 'D'];
export const materias = ['Matemáticas', 'Lenguaje', 'Física', 'Historia', 'Ciencias Naturales', 'Química', 'Inglés'];

const notas = (saber: number, hacer: number, asistencia: number, autoevaluacion: number): NotasTrimestre => ({
  saber,
  hacer,
  asistencia,
  autoevaluacion,
  notaManual: null,
});
const notasTresTrimestres = (
  t1: NotasTrimestre,
  t2: NotasTrimestre,
  t3: NotasTrimestre,
): Record<Trimestre, NotasTrimestre> => ({ t1, t2, t3 });

export const estudiantes = reactive<Estudiante[]>(
  restaurar('estudiantes', [
    {
      id: 1,
      nombre: 'Andrea Belén Flores Rojas',
      rude: 'RUDE-JP2-0001',
      curso: cursosNombres[0],
      paralelo: 'A',
      notas: notasTresTrimestres(notas(39, 34, 9, 5), notas(40, 35, 9, 4), notas(41, 36, 10, 5)),
    },
    {
      id: 2,
      nombre: 'Bruno Alejandro Méndez Paz',
      rude: 'RUDE-JP2-0002',
      curso: cursosNombres[0],
      paralelo: 'B',
      notas: notasTresTrimestres(notas(18, 16, 4, 2), notas(20, 18, 5, 2), notas(24, 19, 6, 3)),
    },
    {
      id: 3,
      nombre: 'Camila Fernanda Vargas León',
      rude: 'RUDE-JP2-0003',
      curso: cursosNombres[1],
      paralelo: 'A',
      notas: notasTresTrimestres(notas(43, 37, 10, 5), notas(42, 38, 9, 5), notas(44, 39, 10, 5)),
    },
    {
      id: 4,
      nombre: 'Diego Nicolás Salvatierra Cruz',
      rude: 'RUDE-JP2-0004',
      curso: cursosNombres[1],
      paralelo: 'C',
      notas: notasTresTrimestres(notas(21, 19, 6, 3), notas(24, 20, 7, 3), notas(25, 22, 7, 4)),
    },
    {
      id: 5,
      nombre: 'Elena Marisol Quiroga Arias',
      rude: 'RUDE-JP2-0005',
      curso: cursosNombres[2],
      paralelo: 'B',
      notas: notasTresTrimestres(notas(38, 32, 9, 4), notas(41, 35, 9, 5), notas(42, 36, 10, 5)),
    },
    {
      id: 6,
      nombre: 'Fabio Andrés Paredes Soto',
      rude: 'RUDE-JP2-0006',
      curso: cursosNombres[2],
      paralelo: 'D',
      notas: notasTresTrimestres(notas(30, 25, 8, 4), notas(27, 23, 7, 3), notas(34, 29, 8, 4)),
    },
    {
      id: 7,
      nombre: 'Gabriela Lucía Mamani Ríos',
      rude: 'RUDE-JP2-0007',
      curso: cursosNombres[3],
      paralelo: 'A',
      notas: notasTresTrimestres(notas(44, 39, 10, 5), notas(43, 38, 10, 5), notas(44, 40, 10, 5)),
    },
    {
      id: 8,
      nombre: 'Héctor Daniel Rivera Suárez',
      rude: 'RUDE-JP2-0008',
      curso: cursosNombres[3],
      paralelo: 'C',
      notas: notasTresTrimestres(notas(24, 20, 7, 3), notas(28, 23, 8, 3), notas(31, 27, 8, 4)),
    },
    {
      id: 9,
      nombre: 'Irene Patricia Arce Molina',
      rude: 'RUDE-JP2-0009',
      curso: cursosNombres[4],
      paralelo: 'B',
      notas: notasTresTrimestres(notas(36, 31, 9, 4), notas(39, 33, 9, 4), notas(41, 35, 10, 5)),
    },
    {
      id: 10,
      nombre: 'Javier Eduardo Torrez Lima',
      rude: 'RUDE-JP2-0010',
      curso: cursosNombres[4],
      paralelo: 'D',
      notas: notasTresTrimestres(notas(20, 18, 6, 3), notas(23, 20, 7, 3), notas(27, 23, 7, 4)),
    },
    {
      id: 11,
      nombre: 'Karla Alejandra Gutiérrez Vaca',
      rude: 'RUDE-JP2-0011',
      curso: cursosNombres[5],
      paralelo: 'A',
      notas: notasTresTrimestres(notas(42, 36, 10, 5), notas(44, 38, 10, 5), notas(43, 39, 10, 5)),
    },
    {
      id: 12,
      nombre: 'Luis Fernando Choque Chávez',
      rude: 'RUDE-JP2-0012',
      curso: cursosNombres[5],
      paralelo: 'C',
      notas: notasTresTrimestres(notas(28, 24, 8, 4), notas(32, 28, 8, 4), notas(35, 29, 9, 4)),
    },
  ]),
);

export const usuarios = reactive<Usuario[]>(
  restaurar('usuarios', [
    {
      id: 1,
      nombre: 'María Elena Quiroga',
      correo: 'direccion@juanpabloii.edu.bo',
      rol: 'Director',
      materia: '',
      activo: true,
    },
    {
      id: 2,
      nombre: 'Carlos Alberto Vargas',
      correo: 'cvargas@juanpabloii.edu.bo',
      rol: 'Profesor',
      materia: 'Matemáticas',
      activo: true,
    },
    {
      id: 3,
      nombre: 'Patricia Rojas Flores',
      correo: 'projas@juanpabloii.edu.bo',
      rol: 'Profesor',
      materia: 'Lenguaje',
      activo: true,
    },
    {
      id: 4,
      nombre: 'José Luis Méndez',
      correo: 'secretaria@juanpabloii.edu.bo',
      rol: 'Secretario',
      materia: '',
      activo: true,
    },
    {
      id: 5,
      nombre: 'Ana Lucía Salvatierra',
      correo: 'admin@juanpabloii.edu.bo',
      rol: 'Administrador',
      materia: '',
      activo: true,
    },
  ]),
);

export const cursos = reactive<Curso[]>(
  restaurar(
    'cursos',
    cursosNombres.map((nombre, index) => ({
      nombre,
      paralelos: [...paralelosBase],
      tutor: ['Carlos Vargas', 'Patricia Rojas', 'Javier Flores', 'Rosa Mamani', 'Luis Paredes', 'Elena Torrez'][index],
    })),
  ),
);

export const escuela = reactive(
  restaurar('escuela', {
    nombre: nombreInstitucion,
    ubicacion: ubicacionInstitucion,
    municipio: 'Warnes',
    zona: 'Satélite Norte, UV 5',
    departamento: 'Santa Cruz',
    pais: 'Bolivia',
    gestion: '2026',
  }),
);

function fechaLocalInicial(): string {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
}
export const preferencias = reactive(restaurar('preferencias', { fechaAsistenciaActual: fechaLocalInicial() }));
export const asistenciasDiarias = reactive<Record<string, EstadoAsistencia>>(restaurar('asistenciasDiarias', {}));
export const historialAsistencias = reactive<RegistroAsistencia[]>(restaurar('historialAsistencias', []));
export const temasAvanzados = reactive<TemaAvanzado[]>(
  restaurar('temasAvanzados', [
    {
      id: 1,
      curso: cursosNombres[0],
      paralelo: 'A',
      fecha: new Date().toISOString().slice(0, 10),
      tema: 'Operaciones con números racionales',
      tareas: 'Resolver ejercicios de práctica del cuaderno.',
      observaciones: 'Repasar la simplificación de fracciones.',
    },
  ]),
);

export const maximosNota: Record<ComponenteNota, number> = {
  saber: 45,
  hacer: 40,
  asistencia: 10,
  autoevaluacion: 5,
};

export function totalTrimestre(nota: NotasTrimestre): number {
  if (nota.notaManual !== null && nota.notaManual !== undefined) {
    return Math.max(0, Math.min(100, Number(nota.notaManual) || 0));
  }
  return (
    valorComponente(nota, 'saber') +
    valorComponente(nota, 'hacer') +
    (Number(nota.asistencia) || 0) +
    (Number(nota.autoevaluacion) || 0)
  );
}

export function valorComponente(nota: NotasTrimestre, componente: 'saber' | 'hacer'): number {
  const maximo = componente === 'saber' ? maximosNota.saber : maximosNota.hacer;
  const valor =
    componente === 'saber'
      ? calcularPromedioActividades(nota.actividadesSaber, nota.saber)
      : calcularPromedioActividades(nota.actividadesHacer, nota.hacer);
  return Math.max(0, Math.min(maximo, Number(valor) || 0));
}

export function calcularPromedioActividades(
  actividades: ActividadEvaluacion[] | undefined,
  valorDirecto: number,
): number {
  if (!actividades?.length) return Number(valorDirecto) || 0;
  return actividades.reduce((total, actividad) => total + (Number(actividad.nota) || 0), 0) / actividades.length;
}

export function promedioAnual(estudiante: Estudiante): number {
  return (
    (totalTrimestre(estudiante.notas.t1) + totalTrimestre(estudiante.notas.t2) + totalTrimestre(estudiante.notas.t3)) /
    3
  );
}

export function siguienteId(items: Array<{ id: number }>): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

watch(
  () => ({
    estudiantes,
    usuarios,
    cursos,
    escuela,
    preferencias,
    asistenciasDiarias,
    historialAsistencias,
    temasAvanzados,
  }),
  (datos) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
    } catch (error) {
      console.warn('No se pudieron guardar los datos académicos en este navegador.', error);
    }
  },
  { deep: true, flush: 'post' },
);
