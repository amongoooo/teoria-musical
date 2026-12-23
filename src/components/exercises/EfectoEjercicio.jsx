import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { PERILLAS, aPerilla, idPerilla, textoHz } from '../../audio/efectos.js'
import { Bombilla, Check } from '../../ui/Iconos.jsx'
import { POP } from '../../ui/movimiento.js'
import PanelEfecto from '../PanelEfecto.jsx'
import Rich from '../Rich.jsx'
import Rondas from './Rondas.jsx'
import { useAvisarRonda } from './rondaActual.js'

/** Tiempo sonando dentro de una zona para que cuente como escuchada (ms). */
const OIR_ZONA = 1000
/** Ventana en la que se mide el pico al ajustar (ms): más de un compás del loop. */
const VENTANA = 2500
/** Tras mover el fader, lo que se ignora mientras el volumen llega (ms). */
const GRACIA = 200
/** Encontrar: tiempo sonando con la campana sobre la resonancia (ms) y lo cerca que cuenta (octavas). */
const OIR_PITIDO = 700
const CERCA = 1 / 3
/** Ventana en la que se mira la reducción del compresor para una zona (ms): un poco más que medio compás del loop. */
const VENTANA_ZONA = 1500
/** Volumen igualado: diferencia que vale (dB) y cuánto tiene que durar (ms). */
const IGUAL_DB = 1
const IGUAL_MS = 2000
/** S7: lo que vale como «igual», en recorrido de la perilla (0–1): un tercio del recorrido, centrado en el original. */
const TOLERANCIA = 1 / 3

/**
 * Paso `efecto` (Producción 2 «Efectos»: el PANEL DE EFECTO, components/PanelEfecto.jsx). Un loop suena a través de un
 * efecto con sus perillas.
 *
 * paso: { fuente (sonido con groove), efectos: [{ tipo, …valores }], perillas: ['frecuencia'], comparar, igualar, objetivo,
 *   canal ('caja': el efecto solo en ese canal, P2.5) }
 * paso.objetivo:
 *  - { tipo: 'explorar', instruccion, zonas: [{ nombre, clave: 'frecuencia', hasta: 400 } | { nombre, desde: 8000 } |
 *      { nombre: 'Sin efecto', ab: 'sin' }], mensaje }
 *      → oír cada zona (1 s sonando con la perilla ahí, o con «Sin efecto»): casillas que se llenan en verde.
 *  - { tipo: 'ajustar', instruccion, zona: [-6, -3], mensaje }
 *      → que los picos de un compás entero queden dentro de la zona del medidor (dB).
 *  - { tipo: 'encontrar', resonancia: 1600 | [1000, 1600, 2500], instruccion, mensaje } (S5 «Barrer y cortar»)
 *      → efectos: [la resonancia escondida (filtro peaking), la campana del usuario (filtro peaking)], efecto: 1.
 *        Barrer con la campana SUBIDA hasta pasar por encima de la resonancia (a ⅓ de octava, +6 dB o más, 0,7 s)
 *        = «Encuéntralo» en oro con la frecuencia; luego bajarla ahí (−6 dB o menos, 0,7 s) = «Córtalo» en verde.
 *  - { tipo: 'igualar', clave: 'ataque', instruccion, rondas: [{ valor, inicial, explicacion }], tolerancia } (S7 «Iguala
 *      de oído», P2.4) → «Original · El tuyo»: mover la perilla hasta que suene como el original y Comprobar. Vale a un
 *      tercio del recorrido de la perilla (`tolerancia`). Se puede fallar: al 1.er error, en oro hacia dónde («Te falta:
 *      más lento»); al 2.º, la perilla salta al valor en rojo y va al repaso. PUNTÚA (es el único que puntúa).
 * Con un compresor (P2.4): `vista` ('curva' | 'tiempo' | 'ambas'); en explorar, una zona puede pedir varias perillas a
 * la vez (`si: [{ clave, desde, hasta }]`) y la reducción (`reduccion: { desde, hasta }`, dB, la más alta del último
 * segundo y medio); en ajustar, `medidor: 'reduccion'` (zona en dB de reducción: [3, 6]) o `medidor: 'volumen'` (las
 * barras Sin y Con iguales, ±1 dB, 2 s).
 * Sidechain (P2.10): `paso.aislar: { nombre: 'Solo el bajo', canal: '808' }` = «Todo · Solo el bajo», y una zona con
 * `aislado: true` se oye así.
 * Dinámica fina (P2.6): en explorar, una zona con `quita: true` se oye con «Lo que quita» (`paso.quita` lo pone en el
 * control); en ajustar, `medidor: 'reduccion'` también mide al de-esser (`ayudas` cambia los textos).
 *  - { tipo: 'puerta', ruido: -38, golpe: -28, zona: [-35, -30], instruccion, mensaje } (S9 «Cierra la puerta»)
 *      → arrastrar el umbral (la línea de oro) entre el soplido y el golpe más suave y dejarlo ahí 2 s sonando. Encima del
 *        golpe más suave = oro «Te comiste los golpes fantasma»; debajo del soplido = «Aún se oye el soplido».
 * Reverb (P2.7, efecto `espacio`): `quita: true` = «Solo la
 * cola» (una zona con `quita: 'ambos'` cuenta de las dos formas); en igualar, cada ronda puede traer su `clave` (Decay y
 * luego Mix) y `direcciones: { clave: [si falta, si sobra] }`.
 * Los demás no puntúan (como explorar en el resto de la app).
 */
export default function EfectoEjercicio({ paso, leccionId, setAccion, siguiente, completar, fallo }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  if (objetivo.tipo === 'ajustar') return <Ajustar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
  if (objetivo.tipo === 'encontrar') return <Encontrar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
  if (objetivo.tipo === 'puerta') return <Puerta paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
  if (objetivo.tipo === 'igualar') return <Igualar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} completar={completar} fallo={fallo} />
  return <Explorar paso={paso} color={color} setAccion={setAccion} siguiente={siguiente} />
}

function Instruccion({ texto }) {
  if (!texto) return null
  return (
    <p className="text-lg font-semibold leading-snug">
      <Rich>{texto}</Rich>
    </p>
  )
}

const valoresDe = (paso) => ({ ...paso.efectos[paso.efecto ?? 0] })

const dentro = (v, { desde, hasta }) => (desde === undefined || v >= desde) && (hasta === undefined || v <= hasta)

/**
 * ¿La zona suena ahora? (con la perilla en su rango y el efecto puesto, o «Sin efecto»). Con un compresor, también varias
 * perillas a la vez (`si`) y la reducción (`reduccion`, contra la más alta de la ventana).
 */
function enZona(z, valores, conEfecto, reduccion = 0, quita = false, aislado = false) {
  if (z.aislado && !aislado) return false
  if (z.ab) return z.ab === 'sin' ? !conEfecto : z.ab === 'quita' ? quita : conEfecto && !quita
  if (!conEfecto) return false
  if (z.quita !== 'ambos' && Boolean(z.quita) !== quita) return false
  if (z.clave !== undefined && !dentro(valores[z.clave], z)) return false
  if (z.si && !z.si.every((c) => dentro(valores[c.clave], c))) return false
  if (z.reduccion && !dentro(reduccion, z.reduccion)) return false
  return true
}

/** La reducción más alta de los últimos `ms` (ventana que corre): [[t, dB]]. */
function maxVentana(lista, t, valor, ms) {
  lista.push([t, valor])
  while (lista.length && lista[0][0] < t - ms) lista.shift()
  return lista.reduce((m, p) => Math.max(m, p[1]), 0)
}

// ---------------------------------------------------------------------------
// Explorar: oír cada zona
// ---------------------------------------------------------------------------

function Explorar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  const zonas = objetivo.zonas ?? []
  const [oidas, setOidas] = useState([])
  const estado = useRef({ valores: valoresDe(paso), conEfecto: true, quita: false, aislado: false, antes: null, tiempo: zonas.map(() => 0), reducciones: [] })
  const listo = zonas.every((_, i) => oidas.includes(i))

  const alPico = (_, t, info) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    const red = maxVentana(e.reducciones, t, e.conEfecto ? info?.fina?.reduccion ?? info?.reduccion ?? 0 : 0, VENTANA_ZONA)
    zonas.forEach((z, i) => {
      if (!enZona(z, e.valores, e.conEfecto, red, e.quita, e.aislado)) return
      e.tiempo[i] += dt
      if (e.tiempo[i] >= OIR_ZONA) setOidas((o) => (o.includes(i) ? o : [...o, i]))
    })
  }

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : oidas.length === 0 ? 'Dale a Reproducir y gira la perilla' : `Escucha cada casilla (${oidas.length}/${zonas.length})`,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Eso hace!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, oidas.length, zonas.length, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-4">
      <Instruccion texto={objetivo.instruccion} />
      {/* Las casillas, arriba del panel: se ven encenderse mientras se gira la perilla. */}
      <ul className={`grid gap-2 ${zonas.length % 2 === 0 ? 'grid-cols-2' : 'grid-cols-3'}`} aria-label="Lo que falta escuchar">
        {zonas.map((z, i) => {
          const ok = oidas.includes(i)
          return (
            <li key={z.nombre}>
              <motion.div
                initial={false}
                animate={ok ? POP : { scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                data-zona-efecto={z.nombre}
                data-oida={ok || undefined}
                className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
                  ok ? 'border-bien-relleno bg-bien-relleno text-blanco' : 'border-zinc-200 bg-white text-zinc-700'
                }`}
              >
                {ok && <Check className="size-4 shrink-0" />}
                {z.nombre}
              </motion.div>
            </li>
          )
        })}
      </ul>
      <PanelEfecto
        fuente={paso.fuente}
        efectos={paso.efectos}
        efecto={paso.efecto ?? 0}
        canal={paso.canal}
        perillas={paso.perillas ?? []}
        comparar={paso.comparar}
        igualar={paso.igualar}
        vista={paso.vista}
        quita={paso.quita}
        aislar={paso.aislar}
        onAislar={(si) => (estado.current.aislado = si)}
        color={color}
        onValores={(v) => (estado.current.valores = v)}
        onComparar={(si) => (estado.current.conEfecto = si)}
        onQuita={(si) => (estado.current.quita = si)}
        onSonando={(si) => !si && Object.assign(estado.current, { antes: null, reducciones: [] })}
        onPico={alPico}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Ajustar: llevar los picos a una zona del medidor
// ---------------------------------------------------------------------------

function Ajustar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  const tipoMedidor = objetivo.medidor ?? 'picos'
  const [lo, hi] = objetivo.zona ?? [0, 0]
  const [estado, setEstado] = useState('quieto') // quieto | midiendo | fuerte | bajo | listo
  // Los valores de los últimos VENTANA ms (ventana que corre): así, al girar, lo de antes sale solo.
  const ventana = useRef({ desde: null, picos: [] })
  const fijo = useRef(false)

  const alPico = (db, t, info) => {
    if (fijo.current) return
    const v = ventana.current
    if (v.desde === null) v.desde = t
    if (t - v.desde < GRACIA) return // el volumen aún se está moviendo
    let nuevo = 'midiendo'
    if (tipoMedidor === 'volumen') {
      // Las barras Sin y Con: en promedio iguales (±1 dB) durante un rato (el volumen sube y baja con el loop).
      const { entrada, efecto } = info?.niveles ?? {}
      if (!Number.isFinite(entrada) || !Number.isFinite(efecto) || entrada < -45) return
      v.picos.push([t, efecto - entrada])
      while (v.picos[0][0] < t - IGUAL_MS) v.picos.shift()
      const media = v.picos.reduce((m, p) => m + p[1], 0) / v.picos.length
      const lleno = t - v.desde - GRACIA >= IGUAL_MS
      nuevo = Math.abs(media) <= IGUAL_DB ? (lleno ? 'listo' : 'midiendo') : media < 0 ? 'bajo' : 'fuerte'
    } else {
      // Picos (dB) o reducción del compresor (dB que baja): el más alto de la ventana, dentro de la zona.
      v.picos.push([t, tipoMedidor === 'reduccion' ? info?.fina?.reduccion ?? info?.reduccion ?? 0 : db])
      while (v.picos[0][0] < t - VENTANA) v.picos.shift()
      const max = v.picos.reduce((m, p) => Math.max(m, p[1]), -Infinity)
      if (max > hi) nuevo = 'fuerte'
      else if (t - v.desde - GRACIA >= VENTANA) nuevo = max < lo ? 'bajo' : 'listo'
    }
    if (nuevo === 'listo') fijo.current = true
    setEstado((e) => (e === nuevo ? e : nuevo))
  }
  // Al girar se vuelve a medir desde cero.
  const reiniciar = () => {
    if (fijo.current) return
    ventana.current = { desde: null, picos: [] }
  }

  const listo = estado === 'listo'
  const AYUDAS = {
    picos: { fuerte: 'Los picos se pasan: bájale', bajo: 'Muy bajito: súbele un poco', midiendo: 'Escuchando los picos…' },
    reduccion: { fuerte: 'Baja de más: sube el umbral', bajo: 'Casi no baja: baja el umbral', midiendo: 'Mirando cuánto baja…' },
    volumen: { fuerte: 'Con efecto suena más fuerte: bájale', bajo: 'Con efecto suena más bajito: súbele', midiendo: 'Comparando el volumen…' },
  }
  const ayuda = estado === 'quieto' ? 'Dale a Reproducir' : objetivo.ayudas?.[estado] ?? AYUDAS[tipoMedidor][estado]

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Con espacio!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-4" data-ajustar={estado}>
      <Instruccion texto={objetivo.instruccion} />
      <PanelEfecto
        fuente={paso.fuente}
        efectos={paso.efectos}
        efecto={paso.efecto ?? 0}
        canal={paso.canal}
        perillas={paso.perillas ?? []}
        zona={objetivo.zona ?? null}
        medidor={tipoMedidor}
        vista={paso.vista}
        comparar={paso.comparar}
        color={color}
        onValores={reiniciar}
        onComparar={reiniciar}
        onSonando={(si) => !si && reiniciar()}
        onPico={alPico}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Encontrar: barrer con la campana subida y cortar la resonancia (S5)
// ---------------------------------------------------------------------------

function Encontrar({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  // Una resonancia de la lista, al azar al abrir el paso (así repetirlo no es de memoria); va en el efecto 0.
  const [{ meta, efectos }] = useState(() => {
    const lista = [].concat(objetivo.resonancia)
    const f = lista[Math.floor(Math.random() * lista.length)]
    return { meta: f, efectos: paso.efectos.map((e, i) => (i === 0 ? { ...e, frecuencia: f } : e)) }
  })
  const [fase, setFase] = useState('buscar') // buscar | encontrado | cortado
  const estado = useRef({ valores: valoresDe(paso), antes: null, tiempo: 0, fase: 'buscar' })

  const alPico = (_, t) => {
    const e = estado.current
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    if (e.fase === 'cortado') return
    const { frecuencia, realce = 0 } = e.valores
    const cerca = Math.abs(Math.log2(frecuencia / meta)) <= CERCA
    const bien = cerca && (e.fase === 'buscar' ? realce >= 6 : realce <= -6)
    e.tiempo = bien ? e.tiempo + dt : 0
    if (e.tiempo < OIR_PITIDO) return
    e.tiempo = 0
    e.fase = e.fase === 'buscar' ? 'encontrado' : 'cortado'
    setFase(e.fase)
  }

  const listo = fase === 'cortado'
  const ayuda = {
    buscar: 'Barre con la campana subida hasta que chille',
    encontrado: 'Ahora baja la ganancia ahí mismo',
  }[fase]

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo ? null : ayuda,
      feedback: listo ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Limpio!', texto: objetivo.mensaje } : null,
      onClick: siguiente,
    })
  }, [listo, ayuda, objetivo, setAccion, siguiente])

  const encontrado = fase !== 'buscar'
  return (
    <div className="flex flex-col gap-4" data-encontrar={fase} data-resonancia={meta}>
      <Instruccion texto={objetivo.instruccion} />
      <ul className="grid grid-cols-2 gap-2" aria-label="Lo que falta">
        <li>
          <motion.div
            initial={false}
            animate={encontrado ? POP : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            data-chip-encontrar={encontrado ? 'si' : 'no'}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
              encontrado ? 'border-fijate bg-fijate-suave text-fijate-tinta' : 'border-zinc-200 bg-white text-zinc-700'
            }`}
          >
            {encontrado && <Bombilla className="size-4 shrink-0" />}
            {encontrado ? `Aquí: ${textoHz(meta)}` : 'Encuéntralo'}
          </motion.div>
        </li>
        <li>
          <motion.div
            initial={false}
            animate={listo ? POP : { scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            data-chip-cortar={listo ? 'si' : 'no'}
            className={`flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border-2 px-2 text-center text-base font-semibold transition-colors duration-200 ${
              listo
                ? 'border-bien-relleno bg-bien-relleno text-blanco'
                : encontrado
                  ? 'border-zinc-300 bg-white text-zinc-800'
                  : 'border-dashed border-zinc-200 bg-white text-zinc-400'
            }`}
          >
            {listo && <Check className="size-4 shrink-0" />}
            {listo ? 'Cortado' : 'Córtalo'}
          </motion.div>
        </li>
      </ul>
      <PanelEfecto
        fuente={paso.fuente}
        efectos={efectos}
        efecto={paso.efecto ?? 1}
        perillas={paso.perillas ?? ['frecuencia', 'realce']}
        color={color}
        onValores={(v) => (estado.current.valores = v)}
        onSonando={(si) => !si && (estado.current.antes = null)}
        onPico={alPico}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Igualar: mover la perilla hasta que suene como el original (S7 «Iguala de oído», P2.4)
// ---------------------------------------------------------------------------

/** Hacia dónde está el original, por perilla: [si el tuyo está debajo, si está encima]. */
const DIRECCION = {
  ataque: ['Te falta: el original agarra más lento.', 'Te pasaste: el original agarra más rápido.'],
  release: ['Te falta: el original suelta más lento.', 'Te pasaste: el original suelta más rápido.'],
  umbral: ['Te pasaste: el original tiene el umbral más arriba.', 'Te falta: el original tiene el umbral más abajo.'],
  ratio: ['Te falta: el original aprieta más.', 'Te pasaste: el original aprieta menos.'],
  // P2.5: el Mix de la compresión en paralelo.
  mezcla: ['Te falta: el original tiene más comprimido.', 'Te pasaste: el original tiene más seco.'],
}

function Igualar({ paso, color, setAccion, siguiente, completar, fallo }) {
  const { objetivo } = paso
  const rondas = objetivo.rondas
  const tolerancia = objetivo.tolerancia ?? TOLERANCIA
  const [r, setR] = useState(0)
  const ronda = rondas[r]
  const clave = ronda.clave ?? objetivo.clave
  useAvisarRonda(r)
  const [intentos, setIntentos] = useState(0)
  const [resultado, setResultado] = useState(null) // null | 'mal' | 'bien' | 'rojo'
  const [fijar, setFijar] = useState(null)
  const [oido, setOido] = useState(false) // ya escuchó el original
  const valor = useRef(ronda.inicial)
  const aciertos = useRef(0)
  const terminado = resultado === 'bien' || resultado === 'rojo'
  const efectos = paso.efectos.map((e, i) => (i === (paso.efecto ?? 0) ? { ...e, [rondas[0].clave ?? objetivo.clave]: rondas[0].inicial } : e))

  const id = idPerilla(paso.efectos[paso.efecto ?? 0].tipo, clave)
  const texto = PERILLAS[id].texto
  const distancia = (v) => aPerilla(id, v) - aPerilla(id, ronda.valor)

  useEffect(() => {
    if (terminado) {
      const ultima = r === rondas.length - 1
      setAccion({
        label: 'Continuar',
        avanza: ultima,
        feedback:
          resultado === 'bien'
            ? { tipo: 'bien', titulo: `¡Igual! Era ${texto(ronda.valor)}.`, texto: ronda.explicacion }
            : { tipo: 'error', titulo: `Era ${texto(ronda.valor)}.`, texto: ronda.explicacion },
        onClick: () => {
          if (!ultima) {
            const siguienteRonda = rondas[r + 1]
            valor.current = siguienteRonda.inicial
            // Lo de esta ronda se queda en su respuesta; si la siguiente es otra perilla, esa empieza en su inicial.
            setFijar({ n: (fijar?.n ?? 0) + 1, valores: { [clave]: ronda.valor, [siguienteRonda.clave ?? objetivo.clave]: siguienteRonda.inicial } })
            setR(r + 1)
            setIntentos(0)
            setResultado(null)
            setOido(false)
            return
          }
          completar?.({ aciertos: aciertos.current, total: rondas.length })
          siguiente()
        },
      })
      return
    }
    const comprobar = () => {
      const d = distancia(valor.current)
      const total = intentos + 1
      setIntentos(total)
      if (Math.abs(d) <= tolerancia / 2) {
        if (intentos === 0) aciertos.current += 1
        setResultado('bien')
      } else if (total >= 2) {
        // La respuesta: la perilla salta al original, en rojo.
        fallo?.(r)
        valor.current = ronda.valor
        setFijar({ n: (fijar?.n ?? 0) + 1, valores: { [clave]: ronda.valor } })
        setResultado('rojo')
      } else setResultado('mal')
    }
    const d = distancia(valor.current)
    const [debajo, encima] = objetivo.direcciones?.[clave] ?? DIRECCION[clave] ?? ['Te falta.', 'Te pasaste.']
    setAccion({
      label: 'Comprobar',
      disabled: !oido,
      ayuda: oido ? null : 'Escucha el original',
      feedback: resultado === 'mal' ? { tipo: 'mal', titulo: d < 0 ? debajo : encima, texto: ronda.pista ?? 'Escucha el original otra vez y compara.' } : null,
      onClick: comprobar,
    })
  }, [r, intentos, resultado, oido, terminado, setAccion, siguiente, completar, fallo]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-4" data-igualar={resultado ?? 'jugando'} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={terminado} />
      <Instruccion texto={ronda.instruccion ?? objetivo.instruccion} />
      <PanelEfecto
        fuente={paso.fuente}
        efectos={efectos}
        efecto={paso.efecto ?? 0}
        canal={paso.canal}
        perillas={[clave]}
        vista={paso.vista}
        original={{ [clave]: ronda.valor }}
        fijar={fijar}
        soloVer={terminado}
        colorPerillas={resultado === 'rojo' ? 'var(--color-mal)' : resultado === 'bien' ? 'var(--color-bien)' : null}
        color={color}
        onOriginal={(si) => si && setOido(true)}
        onValores={(v) => {
          valor.current = v[clave]
          if (resultado === 'mal') setResultado(null)
        }}
      />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Puerta: el umbral entre el soplido y el golpe más suave (S9 «Cierra la puerta», P2.6)
// ---------------------------------------------------------------------------

/** Tiempo sonando con el umbral en su sitio para que cuente (ms). */
const PUERTA_MS = 2000

function Puerta({ paso, color, setAccion, siguiente }) {
  const { objetivo } = paso
  const [lo, hi] = objetivo.zona
  const [estado, setEstado] = useState('quieto') // quieto | abierta (debajo del soplido) | comiendo (encima del golpe) | midiendo | listo
  const datos = useRef({ valores: valoresDe(paso), conEfecto: true, antes: null, tiempo: 0, listo: false })

  const alPico = (_, t) => {
    const e = datos.current
    if (e.listo) return
    const dt = e.antes === null ? 0 : Math.min(100, t - e.antes)
    e.antes = t
    const u = e.valores.umbral
    let nuevo = 'midiendo'
    if (!e.conEfecto) nuevo = 'sin'
    else if (u < lo) nuevo = 'abierta'
    else if (u > hi) nuevo = 'comiendo'
    e.tiempo = nuevo === 'midiendo' ? e.tiempo + dt : 0
    if (e.tiempo >= PUERTA_MS) {
      nuevo = 'listo'
      e.listo = true
    }
    setEstado((s) => (s === nuevo ? s : nuevo))
  }

  const listo = estado === 'listo'
  const AYUDAS = {
    quieto: 'Dale a Reproducir',
    sin: 'Escúchalo con la puerta',
    abierta: 'Aún se oye el soplido: sube la línea',
    midiendo: 'Así… escuchando',
  }

  useEffect(() => {
    setAccion({
      label: 'Continuar',
      avanza: true,
      disabled: !listo,
      ayuda: listo || estado === 'comiendo' ? null : AYUDAS[estado],
      feedback: listo
        ? { tipo: 'bien', titulo: objetivo.tituloBien ?? '¡Silencio entre golpes!', texto: objetivo.mensaje }
        : estado === 'comiendo'
          ? { tipo: 'mal', titulo: 'Te comiste los golpes fantasma.', texto: objetivo.pista ?? 'Baja la línea: debajo del golpe más suave.' }
          : null,
      onClick: siguiente,
    })
  }, [listo, estado, objetivo, setAccion, siguiente]) // eslint-disable-line react-hooks/exhaustive-deps

  const marcas = [
    { db: objetivo.ruido, nombre: 'Soplido', tono: 'gris' },
    { db: objetivo.golpe, nombre: 'Golpe más suave', tono: 'verde' },
  ]
  return (
    <div className="flex flex-col gap-4" data-puerta={estado}>
      <Instruccion texto={objetivo.instruccion} />
      <PanelEfecto
        fuente={paso.fuente}
        efectos={paso.efectos}
        efecto={paso.efecto ?? 0}
        canal={paso.canal}
        perillas={paso.perillas ?? ['umbral']}
        comparar={paso.comparar ?? true}
        marcas={marcas}
        color={color}
        onValores={(v) => {
          datos.current.valores = v
          datos.current.tiempo = 0
        }}
        onComparar={(si) => (datos.current.conEfecto = si)}
        onSonando={(si) => {
          datos.current.antes = null
          if (!si && !datos.current.listo) setEstado('quieto')
        }}
        onPico={alPico}
      />
    </div>
  )
}
