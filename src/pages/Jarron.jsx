import { motion } from 'motion/react'
import { useCallback, useMemo, useState } from 'react'
import { prepararChoques } from '../audio/pelotitas.js'
import { HojaBeat, HojaJarras, HojaLista, Mes } from '../components/HojasJarron.jsx'
import Jarron from '../components/Jarron.jsx'
import SelectorAnio from '../components/SelectorAnio.jsx'
import { conBeat, conCambio, conLista, cuentaDe, enJarras, guardarBeats, guardarJarra, hoy, jarraDe, porEstrenar, rachaDe, textoCuenta, useJarron, verJarras } from '../progress/jarron.js'
import { rutas } from '../router.js'
import { Atras, Jarra, Lapiz } from '../ui/Iconos.jsx'
import { itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { VIDRIO } from '../ui/vidrio.js'
import { BotonInicio } from '../ui/Volver.jsx'

/** '14 de marzo' (con el año si no es este). */
function fechaLarga(f) {
  const [a, m, d] = f.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', ...(f.slice(0, 4) !== hoy().slice(0, 4) && { year: 'numeric' }) })
}

/**
 * TU JARRÓN (#/jarron; propuesta aprobada: https://claude.ai/artifact/8Br1iytp7TN5vHzx2YHjgX): cada beat que terminas en
 * FL es una pelotita del color de su mes, que se revuelve con el dedo; agarrando el vidrio se sacude todo. Un LOOP es una pelotita chica: ocupa y vale la cuarta parte. Arriba, tu racha (días seguidos con un beat o
 * un loop) y «Tus jarras»: cada beat es un punto, cada loop ¼, y los puntos abren formas y vidrios. Sin meta y sin XP. Con `nuevo` (#/jarron/nuevo, el +
 * de Inicio) abre directo la hoja para anotarlo.
 */
export default function PaginaJarron({ nuevo = false }) {
  const { beats, jarras, visto } = useJarron()
  const racha = rachaDe(beats)
  const jarrones = useMemo(() => enJarras(beats), [beats])
  const { puntos, loops, beats: terminados } = cuentaDe(beats)
  const [viendo, setViendo] = useState(Infinity)
  const [elegido, setElegido] = useState(null)
  // El beat que estrena jarra entra cayendo; en la misma jarra, los que llegan siempre caen.
  const [cae, setCae] = useState(null)
  const [hoja, setHoja] = useState(nuevo ? 'nuevo' : null)
  // Con cuál botón se abrió la hoja de anotar.
  const [loop, setLoop] = useState(false)
  const [pegando, setPegando] = useState(false)
  // Lo último que se puede deshacer: { texto, antes: beats }.
  const [deshacer, setDeshacer] = useState(null)

  const j = Math.min(viendo, jarrones.length - 1)
  const jarron = jarrones[j]
  const i = beats.findIndex((b) => b.id === elegido)
  const beat = beats[i]

  const cerrar = useCallback(() => {
    setHoja(null)
    // El + de Inicio ya cumplió: al recargar no vuelve a abrir la hoja.
    if (window.location.hash !== rutas.jarron()) window.history.replaceState(window.history.state, '', rutas.jarron())
  }, [])
  const ver = (id, todos = beats) => {
    const k = enJarras(todos).findIndex((x) => x.some((b) => b.id === id))
    setElegido(k < 0 ? null : id)
    if (k >= 0) setViendo(k)
    setCae(null)
    setDeshacer(null)
  }
  const guardar = (dato) => {
    cerrar()
    if (hoja === 'editar') {
      const otros = conCambio(beats, beat.id, dato)
      guardarBeats(otros)
      ver(beat.id, otros)
      return
    }
    const otros = conBeat(beats, dato)
    const id = Math.max(...otros.map((b) => b.id))
    prepararChoques()
    guardarBeats(otros)
    ver(id, otros)
    setCae(id)
  }
  const cambiar = (otros, texto) => {
    cerrar()
    prepararChoques()
    guardarBeats(otros)
    ver(null)
    setDeshacer({ texto, antes: beats })
  }

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-4 pb-10 sm:pt-8" data-pagina-jarron>
      <motion.header variants={itemLista} className="flex items-center gap-2">
        <BotonInicio />
        <h1 className="sr-only">Tu jarrón</h1>
        <SelectorAnio actual="jarron" />
        <Pulsable
          onClick={() => {
            setPegando(false)
            setHoja('lista')
          }}
          data-ver-lista
          className={`min-h-11 rounded-full px-4 text-base font-medium text-zinc-700 ${VIDRIO}`}
        >
          Lista
        </Pulsable>
      </motion.header>

      <motion.div variants={itemLista} className="relative">
        <Racha {...racha} />
        <Pulsable
          onClick={() => setHoja('jarras')}
          aria-label="Tus jarras"
          data-abrir-jarras
          className={`absolute top-0 right-0 z-10 grid size-12 place-items-center rounded-full text-zinc-700 ${VIDRIO}`}
        >
          <Jarra className="size-6" />
          {porEstrenar(puntos, visto).length > 0 && <span className="absolute top-0.5 right-0.5 size-3 rounded-full bg-fijate" data-por-estrenar />}
        </Pulsable>
        <div className={`mx-auto ${jarrones.length > 1 ? 'w-[min(58vw,14rem,36dvh)]' : 'w-[min(72vw,17rem,48dvh)]'}`}>
          <Jarron
            key={j}
            beats={jarron}
            jarra={jarraDe(jarras, j)}
            elegido={beat && cae === null ? beat.id : null}
            cae={cae}
            onTocar={(id) => ver(id === elegido ? null : id)}
            etiqueta={`Jarra con ${textoCuenta(jarron)}`}
          />
        </div>
      </motion.div>

      <motion.div variants={itemLista} className="flex h-22 items-center rounded-3xl bg-white px-1.5" aria-live="polite" data-ficha>
        {deshacer ? (
          <>
            <span className="flex-1 pl-3 font-titulo text-lg font-bold text-zinc-900">{deshacer.texto}</span>
            <Pulsable
              onClick={() => {
                guardarBeats(deshacer.antes)
                ver(null)
              }}
              data-deshacer
              className="min-h-11 px-3 text-base font-semibold text-produccion-tinta"
            >
              Deshacer
            </Pulsable>
          </>
        ) : beat ? (
          <>
            <Flecha etiqueta="El de antes" a={beats[i - 1]} ver={ver} />
            <span className="flex min-w-0 flex-1 flex-col items-center">
              <span className="max-w-full truncate font-titulo text-lg font-bold text-zinc-900" data-nombre>
                {beat.n || 'Sin nombre'}
              </span>
              <span className="flex items-center gap-2 font-dato text-sm font-medium text-zinc-500">
                <Mes fecha={beat.f} loop={beat.l} />
                {beat.l && 'loop · '}
                {fechaLarga(beat.f)}
              </span>
            </span>
            <Pulsable onClick={() => setHoja('editar')} aria-label="Corregir" data-editar className="grid size-11 shrink-0 place-items-center text-zinc-500">
              <Lapiz className="size-5" />
            </Pulsable>
            <Flecha etiqueta="El de después" a={beats[i + 1]} ver={ver} gira />
          </>
        ) : beats.length ? (
          <span className="flex flex-1 flex-col items-center">
            {loops ? (
              <span className="flex items-baseline gap-5" data-total>
                {terminados > 0 && <Cuenta n={terminados} de="beat" />}
                <Cuenta n={loops} de="loop" />
              </span>
            ) : (
              <span className="font-titulo text-4xl leading-tight font-extrabold text-zinc-900 tabular-nums" data-total>
                {terminados}
              </span>
            )}
            <span className="font-dato text-sm font-medium text-zinc-500">
              {!loops && (terminados === 1 ? 'beat ' : 'beats ')}desde el {fechaLarga(beats[0].f)}
            </span>
          </span>
        ) : (
          <Pulsable
            tipo="tarjeta"
            onClick={() => {
              setPegando(true)
              setHoja('lista')
            }}
            data-traer
            className="min-h-16 flex-1 text-center text-base text-zinc-600"
          >
            ¿Ya tenías beats? <span className="font-semibold text-produccion-tinta">Pega tu lista</span>
          </Pulsable>
        )}
      </motion.div>

      {jarrones.length > 1 && (
        <motion.div variants={itemLista} className="overflow-x-auto border-b-6 border-tierra" role="group" aria-label="Tus jarrones" data-repisa>
          <div className="mx-auto flex w-max gap-3 px-3 pt-1">
            {jarrones.map((x, k) => (
              <Pulsable
                key={k}
                onClick={() => {
                  ver(null)
                  setViendo(k)
                }}
                aria-pressed={k === j}
                aria-label={`Jarra ${k + 1}, ${textoCuenta(x)}`}
                className={`transition-opacity ${k === j ? '' : 'opacity-50'}`}
              >
                <Jarron beats={x} jarra={jarraDe(jarras, k)} className="w-13" />
              </Pulsable>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div variants={itemLista} className="flex gap-2.5">
        <Pulsable
          onClick={() => {
            setLoop(false)
            setHoja('nuevo')
          }}
          data-termine
          className="min-h-15 flex-1 rounded-2xl bg-produccion-relleno text-xl font-semibold text-blanco"
          style={{ boxShadow: '0 5px 0 color-mix(in srgb, var(--color-produccion-relleno), black 28%)' }}
        >
          Terminé un beat
        </Pulsable>
        <Pulsable
          onClick={() => {
            setLoop(true)
            setHoja('nuevo')
          }}
          data-hice-loop
          className="min-h-15 rounded-2xl border-2 border-zinc-200 bg-white px-5 text-lg font-semibold text-produccion-tinta"
        >
          Un loop
        </Pulsable>
      </motion.div>

      <HojaBeat
        abierta={hoja === 'nuevo' || (hoja === 'editar' && Boolean(beat))}
        onCerrar={cerrar}
        beat={hoja === 'editar' ? beat : null}
        loop={loop}
        onGuardar={guardar}
        onQuitar={() => cambiar(beats.filter((b) => b.id !== beat.id), 'Quitado')}
      />
      <HojaJarras
        abierta={hoja === 'jarras'}
        onCerrar={() => {
          verJarras()
          cerrar()
        }}
        puntos={puntos}
        beats={jarron}
        jarra={jarraDe(jarras, j)}
        onCambiar={(x) => guardarJarra(j, x)}
      />
      <HojaLista
        abierta={hoja === 'lista'}
        onCerrar={cerrar}
        beats={beats}
        pegando={pegando}
        setPegando={setPegando}
        onElegir={(id) => {
          cerrar()
          ver(id)
        }}
        onPegar={(l) => {
          const r = conLista(beats, l)
          if (!r.nuevos) {
            cerrar()
            return
          }
          cambiar(r.beats, `${textoCuenta(r.suma)} ${r.nuevos === 1 ? 'nuevo' : 'nuevos'}`)
        }}
      />
    </motion.main>
  )
}

/** «12 beats»: el número en grande y su palabra al lado. */
function Cuenta({ n, de }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="font-titulo text-4xl leading-tight font-extrabold text-zinc-900 tabular-nums">{n}</span>
      <span className="text-base font-semibold text-zinc-600">{n === 1 ? de : `${de}s`}</span>
    </span>
  )
}

/** Días seguidos con al menos un beat o un loop: en coral si hoy ya hay uno; en gris, la de ayer te espera hasta medianoche. */
function Racha({ dias, mejor, hoy: ya }) {
  return (
    <div className="absolute top-0 left-0 flex flex-col" data-racha={dias}>
      <span className={`font-juego text-4xl leading-none font-semibold tabular-nums ${ya ? 'text-produccion-tinta' : 'text-zinc-400'}`}>{dias}</span>
      <span className="w-min text-sm leading-tight font-medium text-zinc-500">{dias === 1 ? 'día seguido' : 'días seguidos'}</span>
      {mejor > dias && <span className="pt-1 font-dato text-xs text-zinc-500">mejor {mejor}</span>}
    </div>
  )
}

function Flecha({ etiqueta, a, ver, gira = false }) {
  return (
    <Pulsable disabled={!a} onClick={() => ver(a.id)} aria-label={etiqueta} data-flecha={gira ? 'luego' : 'antes'} className="grid size-11 shrink-0 place-items-center text-zinc-700 disabled:opacity-25">
      <Atras className={`size-6 ${gira ? 'rotate-180' : ''}`} />
    </Pulsable>
  )
}
