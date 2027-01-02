// Íconos de la app: SVG propios, 24 × 24, trazo de 2 px con puntas redondeadas (como Figtree).
//
// Son los MÍNIMOS (ver la skill de diseño, sección «Íconos»). Un ícono = un significado en toda la app;
// no se añade uno nuevo sin quitar otro. Siempre con texto al lado (o `aria-label` en el botón).
//  - Qué te pide el paso:  Oreja (oído) · Teclas (practicar) · Trofeo (reto en FL)
//  - Cómo va (con su color): Check (bien, verde) · Bombilla (fíjate, oro) · Candado (bloqueado, gris)
//  - Controles de siempre:  Reproducir · Bocina (escuchar otra vez) · Cerrar (salir de una lección
//    o una hoja) · Atras (volver al apartado anterior) · Inicio (ir a la pantalla de inicio) · Opciones
//  - Programar el tema:      Sol (modo claro) · Luna (modo oscuro)
//  - Entrenamientos (Inicio): Oreja (oído) · Metronomo (ritmo) · Pluma (letras)
//  - Barra de pestañas (pedido del usuario): Lapiz (Herramientas) · Pesas (Practicar) · Inicio · Libro (Aprender)
//    · Opciones (Configuración)
//  - Rutas: Cuadritos (botón «Módulos y prácticas», sobre la barra de puntitos) · Corchea (la ruta y el área de
//    Melodía; las demás rutas usan el ícono de su práctica) · Pads (la ruta de Beats, el área Producción y la Caja de ritmos)
//  - Prueba rápida «¿Ya lo sabes?»: Saltar (doble flecha: saltar lo que ya dominas)
//  - Arranque del entrenador de oído: Info (burbuja «más información», oro) · Circulo8 (modo Normal) · Rayo (Rápido)
//    · Cronometro (Contrarreloj)
//  - Tu jarrón: Jarra (escoger forma y vidrio)
// Los módulos NO llevan ícono: se reconocen por su color y su número.

function Icono({ className = 'size-6', grosor = 2, children, titulo }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titulo ? undefined : true}
      role={titulo ? 'img' : undefined}
      aria-label={titulo}
    >
      {children}
    </svg>
  )
}

/** Oído: «esto se responde de oído». */
export function Oreja(props) {
  return (
    <Icono {...props}>
      <path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 3.2-3 4.2-3 7.3a3 3 0 0 1-5.8 1" />
      <path d="M9.8 10a2.2 2.2 0 0 1 4.4 0c0 1.3-1.1 1.8-1.7 2.6" />
    </Icono>
  )
}

/** Tus jarras (#/jarron): escoger la forma y el vidrio. */
export function Jarra(props) {
  return (
    <Icono {...props}>
      <path d="M7.5 3h9M9 3v3.2C6.4 7.6 5 10 5 13c0 3.4 1.6 6 3.5 8h7c1.9-2 3.5-4.6 3.5-8 0-3-1.4-5.4-4-6.8V3" />
      <path d="M5.3 11.5h13.4" />
    </Icono>
  )
}

/** Practicar: teclado, Piano Roll, ritmo (algo que se hace con las manos). */
export function Teclas(props) {
  return (
    <Icono {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M9 13v6M15 13v6" />
      <path d="M7.5 5v8h3V5M13.5 5v8h3V5" fill="currentColor" />
    </Icono>
  )
}

/** Reto en FL Studio (también la isla de Retos y la tarjeta de retos). */
export function Trofeo(props) {
  return (
    <Icono {...props}>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M8.5 20h7M10 17h4" />
    </Icono>
  )
}

/** Bien / hecho: siempre en verde (`text-bien-tinta`, o blanco sobre `bg-bien-relleno`). */
export function Check({ grosor = 2.6, ...props }) {
  return (
    <Icono grosor={grosor} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7" />
    </Icono>
  )
}

/** Fíjate / pista: siempre en oro (`text-fijate-tinta`). */
export function Bombilla(props) {
  return (
    <Icono {...props}>
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z" />
    </Icono>
  )
}

/** Repaso: falló dos veces y vuelve al final de la lección. Siempre en rojo (`text-mal-tinta`). Flecha en círculo. */
export function Repaso(props) {
  return (
    <Icono {...props}>
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v5h-5" />
    </Icono>
  )
}

/**
 * Bandera: pregunta marcada para repasar (sola al salir en rojo, o a mano). Siempre en rojo (`mal-tinta`), como el
 * repaso. `llena`: la tela rellena (marcada); sin ella, solo el contorno (botón para marcar).
 */
export function Bandera({ llena = false, ...props }) {
  return (
    <Icono {...props}>
      <path d="M5 21V4" />
      <path d="M5 4h11.5l-2.5 4 2.5 4H5" fill={llena ? 'currentColor' : 'none'} />
    </Icono>
  )
}

/** Bloqueado: siempre en gris. */
export function Candado(props) {
  return (
    <Icono {...props}>
      <rect x="5" y="11" width="14" height="9.5" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icono>
  )
}

/** Reproducir (relleno). */
export function Reproducir(props) {
  return (
    <Icono {...props}>
      <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
    </Icono>
  )
}

/** Bocina: «escuchar otra vez» (botón sin texto, con `aria-label`; pedido del usuario en el entrenador de oído). */
export function Bocina(props) {
  return (
    <Icono {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" />
      <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.5 6.5a7.8 7.8 0 0 1 0 11" />
    </Icono>
  )
}

/** Sol: el modo claro (Opciones → Apariencia → Programar). */
export function Sol(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </Icono>
  )
}

/** Luna: el modo oscuro (Opciones → Apariencia → Programar). */
export function Luna(props) {
  return (
    <Icono {...props}>
      <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z" />
    </Icono>
  )
}

/** Información: la burbuja ⓘ que se despliega (arranque del entrenador de oído; en oro). */
export function Info(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6h.01" strokeWidth="2.8" />
    </Icono>
  )
}

/** Modo Normal del oído absoluto: el círculo de nivel en 8 partes. */
export function Circulo8(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="12" r="8" strokeDasharray="3.1 3.18" transform="rotate(-80 12 12)" />
      <path d="M12 9v6M9 12h6" />
    </Icono>
  )
}

/** Modo Rápido: un rayo. */
export function Rayo(props) {
  return (
    <Icono {...props}>
      <path d="M13.5 2.5 5 13.5h6.5l-1 8 8.5-11h-6.5z" />
    </Icono>
  )
}

/** Modo Contrarreloj: un cronómetro. */
export function Cronometro(props) {
  return (
    <Icono {...props}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 13.5V9.5M10 2.5h4M12 2.5v3.5M18.2 6.8l1.3-1.3" />
    </Icono>
  )
}

/** Cerrar (✕). */
export function Cerrar({ grosor = 2.4, ...props }) {
  return (
    <Icono grosor={grosor} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icono>
  )
}

/** Atrás (flechita ‹): regresa al apartado anterior (la ✕ es para salir de lecciones y hojas; la casita, a Inicio). */
export function Atras({ grosor = 2.4, ...props }) {
  return (
    <Icono grosor={grosor} {...props}>
      <path d="M15 5l-7 7 7 7" />
    </Icono>
  )
}

/** Escalada (escalones que suben): el modo de Rápido en el que las vidas son las notas que subes. */
export function Escalada(props) {
  return (
    <Icono {...props}>
      <path d="M3 20h5v-5h5v-5h5V5h3" />
    </Icono>
  )
}

/** Metrónomo: el entrenamiento de ritmo. */
export function Metronomo(props) {
  return (
    <Icono {...props}>
      <path d="M9 3h6l4 18H5L9 3z" />
      <path d="M8.2 15h7.6M12 15l4-9" />
    </Icono>
  )
}

/** Pluma: el entrenamiento de letras (analizar rimas, vocabulario, flow). */
export function Pluma(props) {
  return (
    <Icono {...props}>
      <path d="M20 4c-7 0-12 5-13 13l-2 3" />
      <path d="M20 4c0 7-5 11-11 12" />
      <path d="M9 13l4-4" />
    </Icono>
  )
}

/** Corchea: la ruta de Melodía (y el área Melodía en el Curso completo). */
export function Corchea(props) {
  return (
    <Icono {...props}>
      <ellipse cx="8.5" cy="17.5" rx="3.5" ry="2.6" transform="rotate(-20 8.5 17.5)" />
      <path d="M11.8 16.5V3.5c.4 2.6 5.7 3.4 5.7 8" />
    </Icono>
  )
}

/** Inicio (casita). */
/** Un sonido con otro de fondo (Sintetizador, P3.10): la línea que canta sobre dos acordes. */
export function ConFondo(props) {
  return (
    <Icono {...props}>
      <path d="M3 8.5c3 0 3-4 6-4s3 4 6 4 3-4 6-4" />
      <path d="M2.5 20l2.5-6h5l2.5 6M11.5 20l2.5-6h5l2.5 6" />
    </Icono>
  )
}

export function Inicio(props) {
  return (
    <Icono {...props}>
      <path d="M4 11l8-7 8 7" />
      <path d="M6.5 9v11h11V9" />
    </Icono>
  )
}

/** Herramientas (barra de pestañas): un lápiz. */
export function Lapiz(props) {
  return (
    <Icono {...props}>
      <path d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5z" />
      <path d="M13 7l4 4" />
    </Icono>
  )
}

/** Practicar (barra de pestañas): unas pesas (mancuerna). */
export function Pesas(props) {
  return (
    <Icono {...props}>
      <path d="M8 12h8" />
      <rect x="5" y="7" width="3" height="10" rx="1" />
      <rect x="16" y="7" width="3" height="10" rx="1" />
      <path d="M2.5 10v4M21.5 10v4" />
    </Icono>
  )
}

/** Aprender (barra de pestañas): un libro abierto. */
export function Libro(props) {
  return (
    <Icono {...props}>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" />
      <path d="M12 6.5v13" />
    </Icono>
  )
}

/** Opciones (engranaje). */
export function Opciones(props) {
  return (
    <Icono {...props}>
      {/* Engrane de 8 dientes (pedido del usuario: antes eran rayos y parecía un sol). */}
      <path d="M10.14 5.05L10.66 2.49L13.34 2.49L13.86 5.05L15.6 5.76L17.78 4.33L19.67 6.22L18.24 8.4L18.95 10.14L21.51 10.66L21.51 13.34L18.95 13.86L18.24 15.6L19.67 17.78L17.78 19.67L15.6 18.24L13.86 18.95L13.34 21.51L10.66 21.51L10.14 18.95L8.4 18.24L6.22 19.67L4.33 17.78L5.76 15.6L5.05 13.86L2.49 13.34L2.49 10.66L5.05 10.14L5.76 8.4L4.33 6.22L6.22 4.33L8.4 5.76Z" />
      <circle cx="12" cy="12" r="3" />
    </Icono>
  )
}

/** Cuadritos: «módulos y prácticas» de una ruta (como los cuadritos de los módulos en Inicio). */
export function Cuadritos(props) {
  return (
    <Icono {...props}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
    </Icono>
  )
}

/** Pads: un controlador con 4 pads (uno encendido): la ruta de Beats y la Caja de ritmos (área Producción). */
export function Pads(props) {
  return (
    <Icono {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <rect x="7" y="7" width="4" height="4" rx="1" fill="currentColor" />
      <rect x="13" y="7" width="4" height="4" rx="1" />
      <rect x="7" y="13" width="4" height="4" rx="1" />
      <rect x="13" y="13" width="4" height="4" rx="1" />
    </Icono>
  )
}

/** Ícono de cada actividad (ver src/content/actividad.js). */
export const ICONO_ACTIVIDAD = { oido: Oreja, practicar: Teclas, reto: Trofeo }

/**
 * Marca de «hecho»: ✓ blanco en un círculo verde. Para poner sobre cualquier fondo (también sobre el
 * color de un módulo), así el verde siempre significa «bien / hecho». `aro` = color del anillo que la separa.
 */
/** Saltar: doble flecha de la prueba rápida «¿Ya lo sabes?» (saltar las lecciones que ya dominas). */
export function Saltar(props) {
  return (
    <Icono {...props}>
      <path d="M5 6l6 6-6 6" />
      <path d="M13 6l6 6-6 6" />
    </Icono>
  )
}

/** Más: agregar. */
export function Mas({ grosor = 2.6, ...props }) {
  return (
    <Icono grosor={grosor} {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icono>
  )
}

/** Micrófono: grabar. */
export function Microfono(props) {
  return (
    <Icono {...props}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3" />
    </Icono>
  )
}

/** Carpeta: abrir un archivo. */
export function Carpeta(props) {
  return (
    <Icono {...props}>
      <path d="M3.500 18V6.500A1.500 1.500 0 0 1 5 5h4l2 2.500h8a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500H5A1.500 1.500 0 0 1 3.500 18z" />
    </Icono>
  )
}

/** Exportar: sale de la caja, hacia arriba. */
export function Exportar(props) {
  return (
    <Icono {...props}>
      <path d="M12 15V3.500M7.500 8 12 3.500 16.500 8M5 12.500V19a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-6.500" />
    </Icono>
  )
}

/** Tijeras: recortar. */
export function Tijeras(props) {
  return (
    <Icono {...props}>
      <circle cx="6" cy="6.500" r="2.500" />
      <circle cx="6" cy="17.500" r="2.500" />
      <path d="M8.200 7.800L20 17M8.200 16.200L20 7" />
    </Icono>
  )
}

/** Barajar: dos flechas que se cruzan (revolver los pedazos de un sample). */
export function Barajar(props) {
  return (
    <Icono {...props}>
      <path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.4 0 2.500-1.200 3.500-2.800M13 9.800C14 8.200 15.100 7 16.500 7H20" />
      <path d="M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500" />
    </Icono>
  )
}

/**
 * ✓ verde en un círculo (hecho). `saltada`: en CONTORNO (fondo suave, borde y ✓ verdes) = lección saltada con la
 * prueba rápida: cuenta como hecha, pero no la hiciste.
 */
export function MarcaBien({ className = 'size-6', aro, saltada = false }) {
  return (
    <span
      aria-hidden
      data-marca={saltada ? 'saltada' : undefined}
      className={`grid shrink-0 place-items-center rounded-full ${saltada ? 'border-2 border-bien bg-bien-suave text-bien-tinta' : 'bg-bien-relleno text-blanco'} ${className}`}
      style={aro ? { boxShadow: `0 0 0 2.5px ${aro}` } : undefined}
    >
      <Check className="size-[68%]" grosor={3} />
    </span>
  )
}
