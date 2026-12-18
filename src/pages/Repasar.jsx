import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { initPiano, pararRitmo, releaseAll, toneStop } from '../audio/engine.js'
import { RondaActual } from '../components/exercises/rondaActual.js'
import Rich from '../components/Rich.jsx'
import { areaDe } from '../components/useXP.js'
import { TarjetaXP } from '../components/XP.jsx'
import { armarRepaso, preguntaDeBandera } from '../content/apuntes.js'
import { acentoLeccion, codigoLeccion, getLeccion } from '../content/index.js'
import { ACIERTOS_PARA_BAJAR, cuantasBanderas, listaBanderas, resultadoRepaso, useBanderas } from '../progress/banderas.js'
import { getOpciones, useOpciones } from '../progress/opciones.js'
import { XP, sumarXP } from '../progress/xp.js'
import { navegar, rutas } from '../router.js'
import { tinta } from '../ui/color.js'
import { Bandera, Cerrar, MarcaBien } from '../ui/Iconos.jsx'
import { RESORTE, itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'
import { BarraAccion, Etiqueta, PASOS } from './Leccion.jsx'

/**
 * REPASO DE APUNTES (entrega 2 de Banderas y Apuntes; propuesta: https://claude.ai/artifact/1J3oWiHKhf6J29pzSmNsZu).
 *   #/repasar      → todas las banderas (las más viejas primero, como mucho 10)
 *   #/repasar/3.4  → las de una lección
 * Por cada bandera sale una PREGUNTA HERMANA (content/apuntes.js → `preguntaHermana`): otra ronda del mismo paso o una
 * del banco de «¿Ya lo sabes?», nunca la misma si hay otra. Bien a la primera suma a la racha de la bandera; con 2
 * seguidas, baja sola (progress/banderas.js → `resultadoRepaso`). Mismo visor que una lección: un paso por pantalla y
 * el botón de abajo (Comprobar → Continuar). Arriba, un segmento por pregunta (verde bien, rojo mal).
 */
export default function Repasar({ id = null }) {
  const [vuelta, setVuelta] = useState(0)
  return <Visor key={`${id}-${vuelta}`} id={id} onOtraVez={() => setVuelta((v) => v + 1)} />
}

function Visor({ id, onOtraVez }) {
  const [preguntas] = useState(() => armarRepaso({ leccion: id }))
  const [indice, setIndice] = useState(0)
  const [accion, setAccion] = useState(null)
  const [resultados, setResultados] = useState({}) // índice → { bien, racha, bajo }
  const [terminado, setTerminado] = useState(false)
  const xpFinal = useRef(null)
  const { gesto } = useOpciones()
  const volver = id ? rutas.apuntes(id) : rutas.aprender('apuntes')
  const total = preguntas.length

  useEffect(() => {
    initPiano()
    return () => {
      releaseAll()
      toneStop()
      pararRitmo()
    }
  }, [])

  // La pregunta de ahora salió en rojo (o la elegiste mal): no cuenta como bien aunque luego acierte.
  const fallada = useRef(false)
  const estado = useRef({ indice, total, resultados })
  estado.current = { indice, total, resultados }

  const completar = useCallback(
    ({ aciertos, total: t }) => {
      const i = estado.current.indice
      if (estado.current.resultados[i]) return
      const p = preguntas[i]
      const bien = !fallada.current && t > 0 && aciertos >= t
      const res = resultadoRepaso(p.leccion, p.clave, bien, p.hermana.clave) ?? { racha: 0, bajo: false }
      setResultados((r) => ({ ...r, [i]: { bien, ...res } }))
    },
    [preguntas],
  )
  const fallo = useCallback(() => {
    fallada.current = true
  }, [])

  const terminar = useCallback(() => {
    // Experiencia: como el repaso del final de una lección (3 por cada una bien), al área de su lección.
    const partes = {}
    const bien = preguntas.filter((_, i) => estado.current.resultados[i]?.bien)
    if (bien.length && !getOpciones().admin) {
      bien.forEach((p) => sumarXP(areaDe(p.leccion), XP.leccion.repaso))
      partes['Repaso de Apuntes'] = XP.leccion.repaso * bien.length
    }
    xpFinal.current = { total: Object.values(partes).reduce((a, b) => a + b, 0), partes }
    setTerminado(true)
  }, [preguntas])

  const siguiente = useCallback(() => {
    const { indice: i, total: t } = estado.current
    setAccion(null)
    window.scrollTo(0, 0)
    fallada.current = false
    if (i < t - 1) setIndice(i + 1)
    else terminar()
  }, [terminar])

  const salir = () => navegar(volver)

  if (total === 0) return <SinBanderas volver={volver} />
  if (terminado) return <Final id={id} preguntas={preguntas} resultados={resultados} xp={xpFinal.current} volver={volver} onOtraVez={onOtraVez} />

  const pregunta = preguntas[indice]
  const { hermana } = pregunta
  const leccion = getLeccion(pregunta.leccion)
  const acento = acentoLeccion(pregunta.leccion) ?? 'var(--color-zinc-900)'
  const Componente = PASOS[hermana.paso.tipo]
  const boton = accion ?? { label: 'Comprobar', disabled: true }
  const res = resultados[indice]
  const navegacion = {
    invertido: gesto === 'invertido',
    puede: (dir) => dir > 0 && Boolean(boton.avanza && !boton.disabled),
    ir: () => siguiente(),
  }

  return (
    <div className="flex min-h-dvh flex-col" data-repasar={id ?? 'todo'}>
      <header className="pointer-events-none sticky top-0 z-10">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-3 pb-2">
          <Pulsable
            onClick={salir}
            aria-label="Salir del repaso"
            className={`pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
          >
            <Cerrar className="size-6" />
          </Pulsable>
          {/* Un segmento por pregunta: verde = bien a la primera, rojo = otra vez, rojo suave = la de ahora. */}
          <div
            className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full pr-4 pl-3 ${VIDRIO}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={indice}
            aria-label={`Repaso de Apuntes: pregunta ${indice + 1} de ${total}`}
          >
            <span data-cabecera-repaso-apuntes className="flex shrink-0 items-center gap-1 text-sm font-bold text-mal-tinta">
              <Bandera llena className="size-[18px]" />
              Repaso
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-1">
              {preguntas.map((_, i) => {
                const r = resultados[i]
                const color = r ? (r.bien ? 'var(--color-bien)' : 'var(--color-mal)') : i === indice ? 'var(--color-mal-suave)' : 'var(--color-zinc-200)'
                return (
                  <motion.span
                    key={i}
                    data-segmento={r ? (r.bien ? 'bien' : 'mal') : i === indice ? 'actual' : 'pendiente'}
                    className="h-2.5 flex-1 rounded-full"
                    initial={false}
                    animate={{ backgroundColor: color, scaleY: i === indice && !r ? 1.3 : 1 }}
                    transition={RESORTE.pulsar}
                  />
                )
              })}
            </span>
          </div>
        </div>
      </header>

      <motion.main
        key={indice}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ ...RESORTE.pantalla, opacity: { duration: 0.2 } }}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-5 pb-64 pt-4"
        data-hermana={`${pregunta.leccion}:${hermana.clave}`}
        data-de-bandera={pregunta.clave}
      >
        <Etiqueta paso={hermana.paso} indice={hermana.indice ?? -1} repaso="apuntes" />
        {/* De qué lección es y cómo va su bandera (los puntitos: bien a la primera; con todos, baja). */}
        <div className="flex items-center gap-2">
          <p className="inline-flex min-w-0 items-center gap-2 rounded-full bg-zinc-100 py-1 pr-3 pl-2.5 text-sm font-bold text-zinc-700">
            <span className="shrink-0 font-dato" style={{ color: tinta(acento) }}>
              {codigoLeccion(pregunta.leccion)}
            </span>
            <span className="truncate">{leccion?.titulo}</span>
          </p>
          <RachaBandera racha={res ? res.racha : pregunta.racha} bajo={res?.bajo} mal={res && !res.bien} />
        </div>
        {hermana.titulo && <h1 className="font-titulo text-2xl font-bold leading-tight tracking-tight sm:text-4xl">{hermana.titulo}</h1>}
        {hermana.intro && (
          <p className="text-lg leading-relaxed text-zinc-600">
            <Rich>{hermana.intro}</Rich>
          </p>
        )}
        {Componente ? (
          <RondaActual.Provider value={null}>
            <Componente
              paso={hermana.paso}
              leccionId={pregunta.leccion}
              setAccion={setAccion}
              siguiente={siguiente}
              completar={completar}
              fallo={fallo}
            />
          </RondaActual.Provider>
        ) : (
          <p className="text-fijate-tinta">Tipo de paso desconocido: {hermana.paso.tipo}</p>
        )}
      </motion.main>

      <BarraAccion accion={boton} navegacion={navegacion} acento={acento} />
    </div>
  )
}

/**
 * Cómo va la bandera: una pildorita roja con la bandera y un puntito por acierto que hace falta para bajarla
 * (ACIERTOS_PARA_BAJAR). Bien a la primera = el puntito se llena de verde; al llenarse todos, la pildorita se vuelve
 * verde con ✓ («Bajó»). Mal = los puntitos se vacían.
 */
function RachaBandera({ racha, bajo = false, mal = false }) {
  const reducir = useReducedMotion()
  const llenos = bajo ? ACIERTOS_PARA_BAJAR : racha
  return (
    <motion.span
      data-racha-bandera={bajo ? 'bajo' : llenos}
      aria-label={bajo ? 'La bandera bajó' : `Bandera: ${llenos} de ${ACIERTOS_PARA_BAJAR} aciertos seguidos para bajarla`}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full py-1 pr-2.5 pl-2 text-sm font-bold transition-colors duration-300 ${
        bajo ? 'bg-bien-suave text-bien-tinta' : 'bg-mal-suave text-mal-tinta'
      }`}
      animate={mal && !reducir ? { x: [0, -4, 4, -2, 2, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
    >
      {bajo ? <MarcaBien className="size-[18px]" /> : <Bandera llena className="size-4" />}
      {Array.from({ length: ACIERTOS_PARA_BAJAR }, (_, i) => (
        <motion.span
          key={i}
          className="size-2.5 rounded-full border-2"
          initial={false}
          animate={{
            backgroundColor: i < llenos ? 'var(--color-bien)' : 'rgba(0,0,0,0)',
            borderColor: i < llenos ? 'var(--color-bien)' : 'currentColor',
            scale: i === llenos - 1 && !reducir ? [1, 1.5, 1] : 1,
          }}
          transition={RESORTE.rebote}
        />
      ))}
    </motion.span>
  )
}

/** Sin banderas que repasar (las quitaste todas, o las preguntas ya no existen). */
function SinBanderas({ volver }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-5 py-16 text-center" data-sin-banderas>
      <span className="grid size-20 place-items-center rounded-full bg-bien-suave text-bien-tinta" aria-hidden>
        <Bandera className="size-10" />
      </span>
      <h1 className="font-titulo text-3xl font-bold tracking-tight">Nada que repasar</h1>
      <Pulsable href={volver} className="grid min-h-14 w-full place-items-center rounded-2xl bg-zinc-900 text-lg font-semibold text-white">
        Volver a Apuntes
      </Pulsable>
    </main>
  )
}

/**
 * Final del repaso: cuántas bien y la lista de banderas con cómo quedó cada una (bajó en verde con ✓, una más y baja,
 * o sigue en rojo). «Repasar otra vez» si quedan banderas (salen otras preguntas hermanas).
 */
function Final({ id, preguntas, resultados, xp, volver, onOtraVez }) {
  const banderas = useBanderas()
  const bien = preguntas.filter((_, i) => resultados[i]?.bien).length
  const bajaron = preguntas.filter((_, i) => resultados[i]?.bajo).length
  const quedan = id ? cuantasBanderas(id, banderas) : listaBanderas(banderas).length
  const titulo = bajaron > 0 ? (bajaron === 1 ? 'Bajó una bandera' : `Bajaron ${bajaron} banderas`) : bien > 0 ? 'Vas bien' : 'Sigue repasando'

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-5 py-10" data-final-repaso>
      <motion.div variants={itemLista} className="flex flex-col gap-2">
        <p className="inline-flex items-center gap-1.5 font-dato text-sm font-medium uppercase tracking-wider text-mal-tinta" data-resultado-repaso-apuntes>
          <Bandera llena className="size-4" />
          Repaso · {bien} de {preguntas.length}
        </p>
        <h1 className="font-titulo text-3xl font-bold leading-tight tracking-tight [text-wrap:balance] sm:text-4xl">{titulo}</h1>
      </motion.div>

      {xp?.total > 0 && (
        <motion.div variants={itemLista}>
          <TarjetaXP total={xp.total} partes={xp.partes} acento={acentoLeccion(preguntas[0].leccion) ?? 'var(--color-zinc-900)'} />
        </motion.div>
      )}

      <motion.ul variants={lista} className="flex flex-col gap-2">
        {preguntas.map((p, i) => {
          const r = resultados[i]
          const texto = preguntaDeBandera(p.leccion, p.clave)?.texto ?? getLeccion(p.leccion)?.titulo
          const estado = r?.bajo ? 'bajo' : r?.bien ? 'bien' : 'mal'
          const falta = ACIERTOS_PARA_BAJAR - (r?.racha ?? 0)
          return (
            <motion.li
              key={`${p.leccion}:${p.clave}`}
              variants={itemLista}
              data-fila-repaso={estado}
              className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2 ${
                estado === 'bajo' ? 'border-bien bg-bien-suave' : estado === 'bien' ? 'border-zinc-200 bg-white' : 'border-transparent bg-mal-suave'
              }`}
            >
              <span className="grid size-8 shrink-0 place-items-center">
                {estado === 'bajo' ? <MarcaBien className="size-7" /> : <Bandera llena className={`size-6 ${estado === 'mal' ? 'text-mal-tinta' : 'text-zinc-400'}`} />}
              </span>
              <span className="w-11 shrink-0 font-dato text-sm font-medium text-zinc-500">{codigoLeccion(p.leccion)}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-base font-semibold leading-snug text-zinc-900">
                  <Rich>{texto}</Rich>
                </span>
                <span className={`text-sm font-medium ${estado === 'bajo' ? 'text-bien-tinta' : estado === 'bien' ? 'text-zinc-500' : 'text-mal-tinta'}`}>
                  {estado === 'bajo' ? 'Bajó la bandera' : estado === 'bien' ? (falta === 1 ? 'Una más y baja' : `Faltan ${falta}`) : 'Sigue con bandera'}
                </span>
              </span>
            </motion.li>
          )
        })}
      </motion.ul>

      <motion.div variants={itemLista} className="flex flex-col gap-3">
        {quedan > 0 && (
          <Pulsable
            onClick={() => {
              window.scrollTo(0, 0)
              onOtraVez()
            }}
            data-repasar-otra-vez
            className="grid min-h-14 place-items-center rounded-2xl bg-zinc-900 px-6 text-lg font-semibold text-white"
          >
            Repasar otra vez · {quedan}
          </Pulsable>
        )}
        <Pulsable
          href={volver}
          data-volver-apuntes
          className={`grid min-h-14 place-items-center rounded-2xl px-6 text-lg font-semibold ${
            quedan > 0 ? 'border-2 border-zinc-200 bg-white text-zinc-800' : 'bg-zinc-900 text-white'
          }`}
        >
          Volver a Apuntes
        </Pulsable>
      </motion.div>
    </motion.main>
  )
}
