// Qué interacción es cada paso, según el catálogo de src/content/INTERACCIONES.md.
//
// La etiqueta de cada paso = ícono de su ACTIVIDAD + nombre del ejercicio en texto, p. ej.
// «Oído · Escuchar y elegir». Hay solo tres actividades con ícono (oído, practicar, reto en FL);
// las explicaciones (L1–L6) no llevan ícono ni etiqueta.

/** Actividad → texto de la etiqueta. El ícono está en src/ui/Iconos.jsx (ICONO_ACTIVIDAD). */
export const ACTIVIDADES = {
  oido: 'Oído',
  practicar: 'Practica',
  reto: 'Reto en FL',
}

/** Código del catálogo → [actividad, nombre del ejercicio]. */
export const INTERACCIONES = {
  L1: [null, 'Texto solo'],
  L2: [null, 'Texto + sonidos'],
  L3: [null, 'Texto + Piano Roll'],
  L5: [null, '¿Qué se siente?'],
  L7: [null, 'Texto + círculo de quintas'],
  L8: [null, 'Texto + letra analizada'],
  L9: [null, 'Texto + mapa de funciones'],
  L10: [null, 'Texto + rejilla de compases'],
  L11: [null, 'Rack que cambia de género'],
  L14: [null, 'Texto + mapa de canales'],
  L15: [null, 'Texto + curva del compresor'],
  L16: [null, 'Texto + el golpe y la cola'],
  L17: [null, 'Texto + las partes de una reverb'],
  L18: [null, 'Texto + la escalera de armónicos'],
  L19: [null, 'Texto + quién escucha a quién'],
  L20: [null, 'Texto + la perilla que se gira sola'],
  L21: [null, 'Texto + nota o forma'],
  L22: [null, 'Texto + recetas encimadas'],
  L23: [null, 'Texto + lo que el filtro quita'],
  L24: ['practicar', 'El dedo en la tecla'],
  L25: ['practicar', 'La mano que abre el filtro'],
  L26: ['practicar', 'Una vuelta del LFO'],
  O1: ['oido', 'Elegir entre sonidos'],
  O2: ['oido', 'Escuchar y elegir'],
  O3: ['oido', 'Quiz'],
  O4: ['oido', 'Leer el roll y elegir'],
  O5: ['oido', 'Gancho de oído'],
  O6: ['oido', 'Emparejar'],
  O7: ['oido', 'Encontrar en el círculo'],
  O8: ['oido', 'Clasificar'],
  O9: ['oido', 'Analiza la rejilla'],
  P1: ['practicar', 'Explorar'],
  P2: ['practicar', 'Extremos'],
  P3: ['practicar', 'Comparar'],
  P4: ['practicar', 'Todas las octavas'],
  P5: ['practicar', 'Medir un paso'],
  P6: ['practicar', 'Seguir la fórmula'],
  P7: ['practicar', 'Construir un intervalo'],
  P8: ['practicar', 'Construir un acorde'],
  P9: ['practicar', '¿A dónde va?'],
  F1: ['practicar', 'Pad de frecuencia'],
  R1: ['practicar', 'Dibujar libre'],
  R2: ['practicar', 'Copiar un patrón'],
  R3: ['practicar', 'Dar acentos'],
  T1: ['practicar', 'Tocar al pulso'],
  R4: ['practicar', 'La melodía sobre el acorde'],
  R5: ['practicar', 'La línea'],
  R6: ['practicar', 'El elástico'],
  R7: ['practicar', 'Cuatro veces'],
  R8: ['oido', 'Encuéntralo'],
  R9: ['practicar', 'Contéstale'],
  R10: ['oido', 'Corta la cinta'],
  R11: ['practicar', 'Púlelo'],
  R12: ['oido', '¿Cuál era?'],
  P11: ['practicar', 'La torre'],
  P12: ['practicar', 'Los pisos'],
  R13: ['practicar', 'Vístelo'],
  R14: ['practicar', 'La nota quieta'],
  R15: ['practicar', 'La espera'],
  P13: ['practicar', 'Mueve lo justo'],
  R16: ['practicar', 'Los hilos'],
  R17: ['practicar', 'Otro acorde abajo'],
  R18: ['practicar', 'La mano'],
  R19: ['practicar', 'La casa'],
  P14: ['practicar', 'Su lugar'],
  R20: ['practicar', 'El color'],
  R21: ['practicar', 'El vaivén'],
  R22: ['practicar', 'Las dos casas'],
  R23: ['practicar', 'La nota que choca'],
  R24: ['practicar', 'La subida'],
  R25: ['practicar', 'La última casa'],
  R26: ['practicar', 'El mapa'],
  R27: ['practicar', 'La escena'],
  R28: ['practicar', 'El empujón'],
  P15: ['practicar', 'Una nota basta'],
  R29: ['practicar', 'El dominó'],
  R30: ['practicar', 'La bajada'],
  P16: ['practicar', 'La pareja'],
  R31: ['practicar', 'El bajo camina'],
  P17: ['practicar', 'Una se queda'],
  R32: ['practicar', 'El viaje'],
  T2: ['practicar', 'Tap tempo'],
  T3: ['practicar', 'Explorar tempos'],
  T4: ['practicar', 'Comparar versiones'],
  E1: ['practicar', 'Marcar palabras'],
  E2: ['practicar', 'Marcar sílabas'],
  E3: ['practicar', 'Acomodar el flow'],
  S1: ['practicar', 'Channel rack'],
  S3: ['practicar', 'Panel de efecto'],
  S4: ['practicar', 'Ajustar al medidor'],
  S5: ['practicar', 'Barrer y cortar'],
  S6: ['practicar', 'Hacer espacio'],
  S7: ['oido', 'Iguala de oído'],
  S8: ['practicar', 'Golpe y cola'],
  S9: ['practicar', 'Cierra la puerta'],
  S10: ['practicar', 'Reparte los envíos'],
  S11: ['practicar', '¿Dónde cae el eco?'],
  S12: ['practicar', 'Lanza el eco'],
  S13: ['practicar', 'Que se oiga en el celular'],
  S14: ['practicar', 'Que respire'],
  S15: ['practicar', 'La copia'],
  S16: ['practicar', 'Dibuja la subida'],
  S17: ['practicar', 'Arma la transición'],
  S18: ['practicar', 'Arma la onda'],
  S19: ['practicar', 'Arma las capas'],
  S20: ['practicar', 'Separa las voces'],
  S21: ['practicar', 'El punto del filtro'],
  S22: ['practicar', 'La envolvente'],
  S23: ['practicar', 'El camino del filtro'],
  S24: ['practicar', 'La caída'],
  S25: ['practicar', 'La onda del LFO'],
  S26: ['oido', 'Escribe el wobble'],
  S27: ['practicar', 'Los cables'],
  L27: ['practicar', 'La tabla'],
  L28: ['practicar', 'Acelera el vibrato'],
  S28: ['practicar', 'El viaje'],
  S29: ['oido', 'Escribe lo que dice'],
  S30: ['practicar', 'Las hojas'],
  S31: ['practicar', 'El punto de la FM'],
  S32: ['practicar', 'Cuerpo y golpe'],
  S33: ['practicar', 'El taller del 808'],
  S34: ['practicar', 'Las uniones'],
  S35: ['practicar', 'Fondo y frente'],
  S36: ['practicar', 'Cómo se canta'],
  S37: ['practicar', 'El dedo que canta'],
  S38: ['practicar', 'Principio y fin'],
  S39: ['practicar', 'Los cortes'],
  S40: ['practicar', 'Los pedazos'],
  S41: ['practicar', 'Nota y largo'],
  S42: ['practicar', 'Las capas'],
  S43: ['practicar', 'Retrato hablado'],
  S44: ['practicar', 'Tu perilla'],
  S45: ['practicar', 'El escenario'],
  S46: ['practicar', 'El mapa'],
  S47: ['oido', '¿Antes o después?'],
  S48: ['practicar', 'Los golpes'],
  S49: ['oido', 'Solo y con todos'],
  S50: ['practicar', 'La cadena'],
  S51: ['practicar', 'Sílaba por sílaba'],
  S52: ['practicar', 'Una o dos bocinas'],
  S53: ['practicar', 'El ancho por zonas'],
  S54: ['practicar', 'Al lado de la referencia'],
  S55: ['oido', 'Otros lugares'],
  S56: ['practicar', 'El muro'],
  S57: ['oido', 'Dos másters'],
  S58: ['oido', 'Copia de la copia'],
  S59: ['practicar', 'La ficha'],
  S60: ['oido', 'El mapa'],
  S61: ['practicar', 'Tu mapa'],
  S62: ['oido', 'El arco'],
  S63: ['oido', 'El salto'],
  S64: ['oido', 'Las capas'],
  S65: ['practicar', 'El hueco'],
  S66: ['oido', 'El clima'],
  S67: ['practicar', 'Los seis'],
  S68: ['oido', 'Las notas'],
  S69: ['practicar', 'La hoja'],
  P10: ['oido', 'La nota del sample'],
  X1: ['reto', null], // la etiqueta dice solo «Reto en FL»
}

const P_TOCAR = { explorar: 'P1', extremos: 'P2', comparar: 'P3', octavas: 'P4', paso: 'P5', formula: 'P6', acorde: 'P8', descansar: 'P9' }
const R_ROLL = { libre: 'R1', copiar: 'R2', velocity: 'R3' }
const T_PULSO = { seguir: 'T1', tempo: 'T2', explorar: 'T3' }

/** Código de interacción (L1…X1) de un paso. `indice` = su posición en la lección (para el gancho O5). */
export function codigoPaso(paso, indice = -1) {
  switch (paso.tipo) {
    case 'texto':
      if (paso.circulo) return 'L7'
      if (paso.letra) return 'L8'
      if (paso.funciones) return 'L9'
      if (paso.rejilla) return 'L10'
      if (paso.canales) return 'L14'
      if (paso.compresor) return 'L15'
      if (paso.envolvente) return 'L16'
      if (paso.partes) return 'L17'
      if (paso.armonicos) return 'L18'
      if (paso.llave) return 'L19'
      if (paso.mano) return 'L20'
      if (paso.notaOForma) return 'L21'
      if (paso.encimadas) return 'L22'
      if (paso.granos) return 'L29'
      if (paso.relojes) return 'L30'
      if (paso.puntos) return 'L31'
      if (paso.escalones) return 'L32'
      if (paso.escena || paso.mapas || paso.arcos || paso.lineas || paso.motivos) return 'L2'
      if (paso.quita) return 'L23'
      return paso.roll || paso.sobre ? 'L3' : paso.sonidos?.length || paso.fichas?.filas?.length ? 'L2' : 'L1'
    case 'siente':
      return 'L5'
    case 'generos':
      return 'L11'
    case 'elegir': {
      const rondas = paso.rondas ?? []
      if (indice === 0 && rondas.length === 1) return 'O5'
      // Con rondas mezcladas manda la más «rica»: alguna con roll → O4; alguna con sonido → O2.
      if (rondas.some((r) => r.roll)) return 'O4'
      if (rondas.every((r) => !r.opciones)) return 'O1'
      return rondas.some((r) => r.sonidos?.length) ? 'O2' : 'O3'
    }
    case 'emparejar':
      return 'O6'
    case 'circulo':
      return 'O7'
    case 'clasificar':
      return 'O8'
    case 'analizar':
      return 'O9'
    case 'tocar':
      // `paso` con intervalos con nombre (3.ª mayor, 5.ª justa…) es construir un intervalo, no medir un paso.
      if (paso.objetivo?.tipo === 'paso' && paso.objetivo.rondas?.some((r) => r.intervalo)) return 'P7'
      return P_TOCAR[paso.objetivo?.tipo] ?? 'P1'
    case 'frecuencia':
      return 'F1'
    case 'pianoroll':
      return R_ROLL[paso.objetivo?.tipo] ?? 'R1'
    case 'sobre':
      return 'R4'
    case 'linea':
      return 'R5'
    case 'elastico':
      return 'R6'
    case 'veces':
      return 'R7'
    case 'encuentra':
      return 'R8'
    case 'contesta':
      return 'R9'
    case 'cinta':
      return 'R10'
    case 'pule':
      return 'R11'
    case 'cualEra':
      return 'R12'
    case 'torre':
      return 'P11'
    case 'vistelo':
      return 'R13'
    case 'pisos':
      return 'P12'
    case 'espera':
      return 'R15'
    case 'justo':
      return 'P13'
    case 'hilos':
      return 'R16'
    case 'otroAcorde':
      return 'R17'
    case 'laMano':
      return 'R18'
    case 'casa':
      return 'R19'
    case 'colorModo':
      return 'R20'
    case 'vaiven':
      return 'R21'
    case 'dosCasas':
      return 'R22'
    case 'tambienBaja':
      return 'R23'
    case 'llegada':
      return 'R24'
    case 'ultimaCasa':
      return 'R25'
    case 'mundo':
      return 'R26'
    case 'escena':
      return 'R27'
    case 'suLugar':
      return 'P14'
    case 'empujon':
      return 'R28'
    case 'unaNota':
      return 'P15'
    case 'domino':
      return 'R29'
    case 'bajada':
      return 'R30'
    case 'pareja':
      return 'P16'
    case 'bajoCamina':
      return 'R31'
    case 'seQueda':
      return 'P17'
    case 'viaje':
      return 'R32'
    case 'quieta':
      return 'R14'
    case 'pulso':
      // `explorar` con opciones con nombre (p. ej. cuánto swing) compara versiones, no tempos.
      if (paso.objetivo?.tipo === 'explorar' && paso.objetivo.tempos?.some((t) => t.titulo)) return 'T4'
      return T_PULSO[paso.objetivo?.tipo] ?? 'T1'
    case 'marcar':
      return paso.rondas?.some((r) => r.unidad === 'silaba') ? 'E2' : 'E1'
    case 'flow':
      return 'E3'
    case 'rack':
      return 'S1'
    case 'efecto':
      if (paso.objetivo?.tipo === 'puerta') return 'S9'
      // P2.6: el transient shaper en el panel (golpe y cola).
      if (paso.efectos?.[paso.efecto ?? 0]?.tipo === 'transitorio') return 'S8'
      // P2.11: la copia que se arrastra (flanger, chorus o eco).
      if (paso.efectos?.[paso.efecto ?? 0]?.forma === 'copia') return 'S15'
      return { ajustar: 'S4', encontrar: 'S5', igualar: 'S7' }[paso.objetivo?.tipo] ?? 'S3'
    case 'espacio':
      return 'S6'
    case 'envios':
      return 'S10'
    case 'ecos':
      return 'S11'
    case 'lanzar':
      return 'S12'
    case 'celular':
      return 'S13'
    case 'respira':
      return 'S14'
    case 'subida':
      return 'S16'
    case 'transicion':
      return 'S17'
    case 'armar':
      return 'S18'
    case 'ancho': // P3.1: la perilla Ancho de un pulso (como el Panel de efecto, sobre un oscilador)
      return paso.objetivo?.tipo === 'igualar' ? 'S7' : 'S3'
    case 'capas':
      return 'S19'
    case 'separa':
      return paso.objetivo?.tipo === 'igualar' ? 'S7' : 'S20'
    case 'punto':
      return paso.objetivo?.tipo === 'igualar' ? 'S7' : 'S21'
    case 'envolvente':
      // Con `filtro` (P3.5) la envolvente mueve el corte.
      return paso.objetivo?.filtro ? ({ dedo: 'L25', igualar: 'S7' }[paso.objetivo.tipo] ?? 'S23') : paso.objetivo?.fm ? 'S23' : ({ dedo: 'L24', igualar: 'S7' }[paso.objetivo?.tipo] ?? 'S22')
    case 'caida':
      return 'S24'
    case 'lfo':
      return paso.objetivo?.tipo === 'formas' ? 'L26' : 'S25'
    case 'wobble':
      return 'S26'
    case 'cables':
      return 'S27'
    case 'tabla':
      return ['hojear', 'saltos'].includes(paso.objetivo?.tipo) ? 'L27' : 'S28'
    case 'habla':
      return 'S29'
    case 'hojas':
      return 'S30'
    case 'vibrato':
      return 'L28'
    case 'fm':
      return 'S31'
    case 'receta':
      return 'S32'
    case 'taller':
      return paso.objetivo?.tipo === 'igualar' ? 'S7' : 'S33'
    case 'uniones':
      return 'S34'
    case 'duo':
      return paso.objetivo?.tipo === 'igualar' ? 'S7' : 'S35'
    case 'canto':
      return 'S36'
    case 'dedo':
      return 'S37'
    case 'sample':
      return 'S38'
    case 'cortes':
      return 'S39'
    case 'pedazos':
      return 'S40'
    case 'afinar':
      return 'S41'
    case 'encimar':
      return 'S42'
    case 'retrato':
    case 'preset':
      return 'S43'
    case 'macro':
      return 'S44'
    case 'escenario':
      return 'S45'
    case 'mapa':
      return 'S46'
    case 'fader':
      return 'S47'
    case 'golpes':
      return 'S48'
    case 'solo':
      return 'S49'
    case 'cadena':
      return 'S50'
    case 'silabas':
      return 'S51'
    case 'bocinas':
      return 'S52'
    case 'zonas':
      return 'S53'
    case 'alLado':
      return 'S54'
    case 'lugares':
      return 'S55'
    case 'muro':
      return 'S56'
    case 'masters':
      return 'S57'
    case 'copia':
      return 'S58'
    case 'ficha':
      return 'S59'
    case 'partes':
      return 'S60'
    case 'tuMapa':
      return 'S61'
    case 'arco':
      return 'S62'
    case 'salto':
      return 'S63'
    case 'arreglo':
      return 'S64'
    case 'hueco':
      return 'S65'
    case 'clima':
      return 'S66'
    case 'seis':
      return 'S67'
    case 'notas':
      return 'S68'
    case 'hoja':
      return 'S69'
    case 'notaDe':
      return 'P10'
    case 'teclado':
      return 'S37'
    case 'reto':
      return 'X1'
    default:
      return null
  }
}

/** { codigo, actividad, texto, ejercicio } de un paso, o null si es una explicación (sin etiqueta). `ejercicio` puede faltar (X1). */
export function etiquetaPaso(paso, indice) {
  const codigo = codigoPaso(paso, indice)
  const [actividad, ejercicio] = INTERACCIONES[codigo] ?? []
  if (!actividad) return null
  // S23 con otro destino (P3.8): lo que se mueve es la cantidad de la FM.
  // S50 sin efectos (P4.8): los pasos para publicar; con 'arreglos' (P5.5), qué se arregla primero.
  // S37 sin dedo que canta (P3.12): el mismo teclado, tocando un sample.
  const suyo = codigo === 'S23' && paso.objetivo.fm ? 'El camino de la cantidad' : ['lanzar', 'arreglos'].includes(paso.objetivo?.tipo) ? 'En orden' : paso.tipo === 'teclado' ? 'El teclado' : paso.tipo === 'preset' ? 'Tu preset' : ejercicio
  return { codigo, actividad, texto: ACTIVIDADES[actividad], ejercicio: suyo }
}

/** Ejercicios que tienen el sub-tipo con el que se puede fallar (los demás de su tipo no puntúan). */
const FALLAN = {
  tocar: ['comparar', 'octavas', 'paso', 'formula', 'acorde', 'resolver', 'descansar'],
  sobre: ['arreglar'],
  linea: ['oido', 'arreglar'],
  elastico: ['igualar'],
  veces: ['oido', 'arreglar'],
  contesta: ['arreglar'],
  pule: ['arreglar'],
  cualEra: ['oido'],
  torre: ['oido'],
  vistelo: ['oido', 'arreglar'],
  pisos: ['oido'],
  quieta: ['oido', 'arreglar'],
  espera: ['oido', 'arreglar'],
  justo: ['arreglar'],
  hilos: ['arreglar'],
  otroAcorde: ['arreglar'],
  laMano: ['arreglar'],
  casa: ['buscar'],
  colorModo: ['igualar'],
  dosCasas: ['oido'],
  vaiven: ['elegir'],
  tambienBaja: ['arreglar'],
  empujon: ['oido'],
  domino: ['armar'],
  pareja: ['doble'],
  bajoCamina: ['arreglar'],
  seQueda: ['quieta'],
  viaje: ['llegar'],
  llegada: ['igualar'],
  ultimaCasa: ['prender', 'voz'],
  mundo: ['repartir'],
  suLugar: ['encontrar'],
  pianoroll: ['copiar', 'velocity'],
  rack: ['copiar'],
  efecto: ['igualar'],
  respira: ['soltar'],
  armar: ['meta'],
  ancho: ['igualar'],
  capas: ['arreglar'],
  separa: ['afinar', 'igualar'],
  punto: ['igualar', 'sigue', 'sitio'],
  envolvente: ['igualar', 'arreglar'],
  caida: ['arreglar'],
  lfo: ['arreglar'],
  cables: ['arreglar'],
  tabla: ['arreglar'],
  hojas: ['ordenar'],
  fm: ['arreglar'],
  receta: ['adivinar'],
  taller: ['arreglar', 'igualar'],
  uniones: ['escribir'],
  duo: ['igualar', 'frente'],
  canto: ['escribir', 'arreglar'],
  sample: ['vuelta', 'bordes'],
  cortes: ['poner'],
  pedazos: ['escribir'],
  afinar: ['llegar'],
  encimar: ['sumar'],
  retrato: ['armar'],
  macro: ['contar'],
  escenario: ['arreglar', 'donde'],
  mapa: ['arreglar'],
  golpes: ['arreglar', 'igualar'],
  cadena: ['ordenar', 'master', 'lanzar', 'arreglos'],
  silabas: ['volumen', 'nota'],
  bocinas: ['abrir'],
  zonas: ['arreglar'],
  alLado: ['volumen', 'balance'],
  lugares: ['juzgar'],
  muro: ['zona'],
  ficha: ['frenar'],
  partes: ['oido'],
  tuMapa: ['arreglar'],
  arco: ['oido', 'arreglar'],
  salto: ['oido'],
  arreglo: ['oido', 'arreglar'],
  clima: ['oido'],
  seis: ['llegar'],
}
const SIEMPRE_FALLAN = new Set(['escena', 'unaNota', 'bajada', 'elegir', 'emparejar', 'clasificar', 'analizar', 'circulo', 'marcar', 'flow', 'ecos', 'subida', 'transicion', 'wobble', 'habla', 'notaDe', 'fader', 'solo', 'masters', 'copia', 'hueco', 'notas', 'encuentra', 'cinta'])

/**
 * ¿Se puede fallar este paso? (= llama a `fallo` al salir en rojo). Solo esos llevan el botón de la BANDERA
 * (progress/banderas.js): explicaciones, explorar, dibujar libre, Toca al pulso, efectos y retos no.
 */
export function puedeFallar(paso) {
  if (SIEMPRE_FALLAN.has(paso?.tipo)) return true
  return Boolean(FALLAN[paso?.tipo]?.includes(paso.objetivo?.tipo))
}

/**
 * Una pregunta del paso, sola: el paso con solo la ronda `r` (en `rondas` o en `objetivo.rondas`). Un paso sin rondas
 * se repite entero. La usan el repaso del final de la lección y el repaso de Apuntes (preguntas hermanas).
 */
export function soloRonda(paso, r) {
  if (paso.rondas) return { ...paso, rondas: [paso.rondas[r] ?? paso.rondas[0]] }
  if (paso.objetivo?.rondas) return { ...paso, objetivo: { ...paso.objetivo, rondas: [paso.objetivo.rondas[r] ?? paso.objetivo.rondas[0]] } }
  return paso
}

/** Cuántas preguntas (rondas) tiene un paso: 1 si no tiene rondas. */
export const rondasDe = (paso) => (paso.rondas ?? paso.objetivo?.rondas)?.length ?? 1
