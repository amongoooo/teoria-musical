import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { acentoLeccion } from '../../content/index.js'
import { guardarSinte, leerSinte } from '../../progress/sinte.js'
import { conRieles, girar } from '../../theory/macro.js'
import { pareja, rieles as tresRieles, sonidoDe } from '../../theory/preset.js'
import { MAX_MIOS } from '../../theory/sinte.js'
import { claro, tinta } from '../../ui/color.js'
import { ENTRA_DERECHA } from '../../ui/movimiento.js'
import Pulsable from '../../ui/Pulsable.jsx'
import CartasRetrato from '../CartasRetrato.jsx'
import { PerillaGrande, Rieles } from '../PerillaMacro.jsx'
import { useSonido } from '../useSonido.js'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { BotonBucle } from './SubidaEjercicio.jsx'

const LARGO = 20
const TITULOS = ['¿A qué quieres que suene?', '**Cuatro preguntas**, una a la vez.', '**Tu perilla**: arrastra el 0 y el 100 de cada línea.', 'Ponle un **nombre que encuentres**.']
const ayudas = ['Elige una idea o escribe la tuya', null, null, 'Escribe un nombre']

/**
 * Paso `preset` (S43 + S44 libres, P3.13): una idea, sus cuatro cartas, su perilla y su nombre; se guarda en el Sintetizador
 * (progress/sinte.js). Si ya hay MAX_MIOS, se elige cuál reemplazar. No puntúa.
 * objetivo: { ideas: ['Lluvia', …], cartas, tituloBien, mensaje, sinGuardar }
 */
export default function PresetEjercicio({ paso, leccionId, setAccion, siguiente }) {
  const { objetivo } = paso
  const color = acentoLeccion(leccionId)
  const [parte, setParte] = useState(0)
  const [idea, setIdea] = useState('')
  const [nombre, setNombre] = useState('')
  const [cartas, setCartas] = useState(objetivo.cartas)
  const [rieles, setRieles] = useState(() => tresRieles([0.3, 0.9], [0.5, 0.15], [0, 0.35]))
  const [valor, setValor] = useState(0.5)
  const [mios] = useState(() => leerSinte().mios)
  const [cambia, setCambia] = useState(null) // cuál se reemplaza
  const [guardado, setGuardado] = useState(null) // 'si' | 'no'
  const conPerilla = parte > 1
  const sonido = useMemo(() => {
    const s = sonidoDe(cartas)
    return conPerilla ? girar(conRieles(s, rieles), valor) : s
  }, [cartas, conPerilla, rieles, valor])
  const { sonando, alternar, relevar, empezar } = useSonido(sonido, 'melodia')
  const lleno = mios.length >= MAX_MIOS
  const falta = parte === 0 ? !idea.trim() : parte === 3 && (!nombre.trim() ? true : lleno && !cambia && 'cual')

  useEffect(() => {
    if (guardado) {
      const [titulo, texto] = guardado === 'si' ? [objetivo.tituloBien, objetivo.mensaje] : objetivo.sinGuardar
      return setAccion({ label: 'Continuar', avanza: true, feedback: { tipo: guardado === 'si' ? 'bien' : 'mal', titulo, texto }, onClick: siguiente })
    }
    setAccion({
      label: 'Continuar',
      disabled: Boolean(falta),
      flotante: !falta,
      ayuda: falta === 'cual' ? 'Elige cuál reemplazar' : falta ? ayudas[parte] : null,
      feedback: null,
      onClick: () => {
        if (parte < 3) {
          if (!parte) setNombre((n) => n || idea.trim())
          return setParte(parte + 1)
        }
        // Lo que haya en el Sintetizador se queda como está: el tuyo entra a la lista.
        const datos = leerSinte()
        const mio = { ...sonido, id: `mio-${Date.now().toString(36)}`, nombre: nombre.trim().slice(0, LARGO) }
        const lista = cambia ? datos.mios.map((m) => (m.id === cambia ? mio : m)) : [...datos.mios, mio]
        setGuardado(guardarSinte({ ...datos, mios: lista }) ? 'si' : 'no')
      },
    })
  }, [parte, falta, idea, nombre, sonido, cambia, guardado, objetivo, setAccion, siguiente])

  return (
    <div className="flex flex-col gap-4" data-preset={guardado ? `guardado-${guardado}` : parte}>
      <Rondas total={4} actual={parte} hecha={Boolean(guardado)} />
      <motion.div key={parte} {...ENTRA_DERECHA} className="flex flex-col gap-4">
        <Instruccion texto={TITULOS[parte]} />
        {parte === 0 && (
          <>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Ideas">
              {objetivo.ideas.map((x) => (
                <Pulsable
                  key={x}
                  data-idea={x}
                  aria-pressed={idea === x}
                  onClick={() => setIdea(x)}
                  className={`min-h-14 rounded-2xl border-2 px-2 text-lg font-semibold ${idea === x ? '' : 'border-zinc-200 bg-white text-zinc-800'}`}
                  style={idea === x ? { borderColor: tinta(color), background: claro(color), color: tinta(color) } : undefined}
                >
                  {x}
                </Pulsable>
              ))}
            </div>
            <Campo etiqueta="O la tuya" valor={objetivo.ideas.includes(idea) ? '' : idea} onValor={setIdea} />
          </>
        )}
        {parte > 0 && (
          <div className="flex items-center gap-3">
            <BotonBucle sonando={sonando} onClick={alternar} />
            {parte < 3 && <p className="min-w-0 truncate font-titulo text-2xl font-bold tracking-tight">«{idea.trim()}»</p>}
          </div>
        )}
        {parte === 1 && (
          <CartasRetrato
            cartas={cartas}
            color={color}
            onCarta={(que, v) => {
              const nuevas = { ...cartas, [que]: v }
              setCartas(nuevas)
              relevar(pareja(sonidoDe(nuevas)))
            }}
          />
        )}
        {parte === 2 && (
          <div className="flex flex-col gap-2 rounded-3xl border border-zinc-200 bg-white p-3">
            <PerillaGrande
              valor={valor}
              color={color}
              onValor={(v) => {
                setValor(v)
                empezar()
              }}
            />
            <Rieles rieles={rieles} valor={valor} color={color} onRiel={(que, n) => setRieles((l) => l.map((x) => (x.que === que ? { ...x, ...n } : x)))} />
          </div>
        )}
        {parte === 3 && (
          <>
            <Campo etiqueta="Nombre" valor={nombre} onValor={setNombre} disabled={Boolean(guardado)} />
            <p className="text-base text-zinc-600">Qué es y cómo suena: «Pad lluvia lento».</p>
            {lleno && !guardado && (
              <div className="flex flex-col gap-2">
                <p className="text-base font-semibold text-zinc-800">Ya tienes {MAX_MIOS}. ¿Cuál reemplazas?</p>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Cuál reemplazar">
                  {mios.map((m) => (
                    <Pulsable
                      key={m.id}
                      data-reemplaza={m.id}
                      aria-pressed={cambia === m.id}
                      onClick={() => setCambia(cambia === m.id ? null : m.id)}
                      className={`min-h-12 truncate rounded-2xl border-2 px-2 text-base font-semibold ${cambia === m.id ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'}`}
                    >
                      {m.nombre}
                    </Pulsable>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  )
}

function Campo({ etiqueta, valor, onValor, ...resto }) {
  return (
    <label className="flex flex-col gap-1.5 text-base font-semibold text-zinc-600">
      {etiqueta}
      <input
        value={valor}
        maxLength={LARGO}
        autoComplete="off"
        data-campo
        onChange={(e) => onValor(e.target.value)}
        className="min-h-13 rounded-2xl border-2 border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900"
        {...resto}
      />
    </label>
  )
}
