import type {
  Faq,
  Feature,
  InstitutionOption,
  Service,
  Stat,
  Step,
  TeamMember,
  Testimonial,
} from '@/types';

export const heroStats: Stat[] = [
  { value: '+80', label: 'Familias confían en nosotros' },
  { value: '+5', label: 'Años de experiencia' },
  { value: '100%', label: 'Traslados monitoreados por GPS' },
];

export const services: Service[] = [
  {
    id: 'personalizado',
    icon: 'person',
    title: 'Atención personalizada',
    description:
      'Conocemos las necesidades de cada niño para brindar un traslado seguro, tranquilo y adaptado a su ritmo.',
  },
  {
    id: 'contencion',
    icon: 'van',
    title: 'Traslados con contención',
    description:
      'Cada viaje está pensado para que el niño se sienta acompañado y seguro de principio a fin, con celadoras capacitadas.',
  },
  {
    id: 'destinos',
    icon: 'pin',
    title: 'Directo a su destino',
    description:
      'Lo llevamos a su centro de terapia, rehabilitación o tratamiento, respetando horarios y bienestar.',
  },
  {
    id: 'rutas',
    icon: 'route',
    title: 'Rutas a medida',
    description:
      'Diseñamos cada recorrido según las necesidades del niño, su destino y la rutina de la familia.',
  },
];

/** Franja de confianza debajo de las cifras (texto del Figma V2, confirmar con LC) */
export const trustPoints: string[] = [
  'Trabajamos con las principales obras sociales',
  'Personal certificado y con capacitación continua',
  'Traslados asegurados de punta a punta',
];

export const features: Feature[] = [
  {
    title: 'Conductores profesionales',
    description:
      'Personal apto y capacitado para el traslado adecuado y seguro de los niños.',
  },
  {
    title: 'Atención personalizada',
    description:
      'Conocemos las necesidades de cada niño para brindar un traslado seguro, tranquilo y adaptado.',
  },
  {
    title: 'Celadoras capacitadas',
    description:
      'Nuestro personal cuenta con capacitaciones constantes para estar preparados y brindar la mejor atención a cada niño.',
  },
  {
    title: 'Seguimiento GPS',
    description:
      'La empresa cuenta con monitoreo de cada vehículo en tiempo real para la seguridad de sus hijos y el control del recorrido.',
  },
  {
    title: 'Comunicación directa',
    description:
      'El personal a cargo de su hijo se pondrá en contacto para mantenerlo informado y coordinar horarios de traslado.',
  },
];

export const steps: Step[] = [
  {
    number: 1,
    title: 'Contactanos',
    description:
      'Contanos sobre tu hijo, su obra social, la institución y sus horarios de terapia.',
  },
  {
    number: 2,
    title: 'Entrevista',
    description: 'Coordinamos un encuentro para conocernos y despejar todas tus dudas.',
  },
  {
    number: 3,
    title: 'Armamos la ruta',
    description:
      'Evaluamos distancias, necesidades y horarios para diseñar el traslado ideal.',
  },
  {
    number: 4,
    title: '¡A trasladar!',
    description:
      'Tu hijo comienza sus traslados. Seguimiento y comunicación desde el primer día.',
  },
];

/**
 * Testimonios del Figma V2. Antes de publicar en producción,
 * confirmar con LC que son reales y que las familias autorizan su uso.
 */
export const testimonials: Testimonial[] = [
  {
    id: '1',
    text: 'Llevan a mi hijo al centro de terapia todos los días con mucha paciencia y cuidado. Se nota que entienden sus necesidades.',
    author: 'María G.',
    role: 'Mamá de Lucas, 8 años',
  },
  {
    id: '2',
    text: 'El seguimiento por GPS y la comunicación constante son un alivio. Sé cuándo sale y cuándo está por llegar a casa.',
    author: 'Carlos N.',
    role: 'Papá de Tomás',
  },
  {
    id: '3',
    text: 'Profesionales y humanos. Los conductores tratan a mi hijo con respeto y cariño, siempre atentos ante cualquier consulta.',
    author: 'Ana L.',
    role: 'Mamá de Mateo, 6 años',
  },
];

/**
 * Equipo: nombres y cargos de ejemplo del Figma V2 (sin fotos todavía).
 * Reemplazar por el equipo real de LC, con su permiso, antes de publicar.
 */
export const team: TeamMember[] = [
  { id: 'maria', name: 'María González', role: 'Celadora Senior', tone: '#50443a' },
  { id: 'carlos', name: 'Carlos Rodríguez', role: 'Chofer Especializado', tone: '#3a4850' },
  { id: 'ana', name: 'Ana Fernández', role: 'Celadora', tone: '#44503e' },
  { id: 'luis', name: 'Luis Martínez', role: 'Chofer', tone: '#5a4637' },
];

export const faqs: Faq[] = [
  {
    question: '¿Trabajan con obras sociales?',
    answer:
      'Sí, trabajamos con las principales obras sociales y prepagas. Contanos la tuya y te confirmamos la cobertura antes de la entrevista.',
  },
  {
    question: '¿Cómo se garantiza la seguridad del traslado?',
    answer:
      'Cada vehículo cuenta con GPS monitoreado en tiempo real, celadoras capacitadas y conductores con formación específica en traslados especiales.',
  },
  {
    question: '¿Puedo cambiar los horarios de terapia?',
    answer:
      'Sí. Nos comunicamos directamente con vos para reprogramar rutas y horarios cuando cambian los tratamientos de tu hijo.',
  },
  {
    question: '¿Cuánto tardan en coordinar el primer traslado?',
    answer:
      'Después de la entrevista inicial, en general el traslado queda armado y en marcha dentro de la misma semana.',
  },
];

/** Instituciones frecuentes — personalizá esta lista con las reales */
export const institutionOptions: InstitutionOption[] = [
  { value: 'centro-terapia-integral', label: 'Centro de terapia integral' },
  { value: 'centro-rehabilitacion', label: 'Centro de rehabilitación' },
  { value: 'instituto-desarrollo', label: 'Instituto de desarrollo infantil' },
  { value: 'centro-estimulacion', label: 'Centro de estimulación temprana' },
  { value: 'otra', label: 'Otra institución (escribir nombre)' },
];
