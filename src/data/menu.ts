import {
  person,
  people,
  school,
  book,
  calendar,
  home,
  settings,
  logOut,
  chatbox,
  notifications,
  statsChart,
  folder,
} from 'ionicons/icons';

export const menuItems = [
  {
    nombre: 'Usuarios',
    icon: person,
    ruta: '/usuarios',
    color: 'primary',
    descripcion: 'Accesos, roles y personal institucional',
  },
  {
    nombre: 'Estudiantes',
    icon: people,
    ruta: '/estudiantes',
    color: 'secondary',
    descripcion: 'Matrículas, notas y libretas académicas',
  },
  {
    nombre: 'Escuela',
    icon: school,
    ruta: '/escuela',
    color: 'tertiary',
    descripcion: 'Datos oficiales y organización de cursos',
  },
  {
    nombre: 'Libro',
    icon: book,
    ruta: '/libro',
    color: 'success',
    descripcion: 'Asistencia y avance curricular diario',
  },
];
