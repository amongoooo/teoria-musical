import { useRef, useState } from 'react'
import { callarPedazos, tocarPedazo } from '../../audio/pedazos.js'
import { midi, nombre } from '../../theory/notas.js'
import { duraDisco } from '../../theory/samples.js'
import { Bocina } from '../../ui/Iconos.jsx'
import Pulsable from '../../ui/Pulsable.jsx'
import Piano from '../Piano.jsx'
import { Instruccion } from './PuntoFiltro.jsx'
import Rondas from './Rondas.jsx'
import { useJuicio } from './useJuicio.js'

const mismaNota = (a, b) => (midi(a) - midi(b)) % 12 === 0
/** Hacia dónde queda la nota desde la que tocaste, por el camino corto (semitonos). */
const cercaDe = (nota, tocada) => ((((midi(nota) - midi(tocada)) % 12) + 18) % 12) - 6
const sinOctava = (n) => nombre(n, { octava: false })

/**
 * Paso `notaDe` (P10 «La nota del sample», P3.12): suena un sample y se busca su nota en el piano, en cualquier octava. PUNTÚA.
 * objetivo { instruccion, rondas: [{ disco, nota: 'D4', octava, explicacion }] }.
 */
export default function NotaSample({ paso, ...visor }) {
  const { instruccion, rondas } = paso.objetivo
  const [tocada, setTocada] = useState(null)
  const [oido, setOido] = useState(false)
  const [senal, setSenal] = useState(null)
  const veces = useRef(0)
  const { r, ronda, resultado, aviso, limpiar } = useJuicio({
    ...visor,
    rondas,
    listo: oido && Boolean(tocada),
    ayuda: oido ? 'Búscala en el piano' : 'Escucha el sample',
    falla: (x) => (mismaNota(tocada, x.nota) ? null : cercaDe(x.nota, tocada) > 0 ? 'arriba' : 'abajo'),
    aviso: (f) => [`${sinOctava(tocada)} no es.`, f === 'arriba' ? 'Está un poco **más arriba**. Tócalos casi juntos.' : 'Está un poco **más abajo**. Tócalos casi juntos.'],
    respuesta: (res, x) => [`${res === 'bien' ? '¡Esa es! ' : ''}Es ${sinOctava(x.nota)}.`, x.explicacion],
    resolver: (x) => setSenal({ notas: [x.nota], n: ++veces.current }),
    pasar: () => {
      callarPedazos()
      setTocada(null)
      setOido(false)
    },
  })
  return (
    <div className="flex flex-col gap-4" data-nota-sample={resultado ?? (aviso ? `aviso-${aviso}` : 'jugando')} data-ronda={r}>
      <Rondas total={rondas.length} actual={r} hecha={Boolean(resultado)} />
      <Instruccion texto={instruccion} />
      <Pulsable
        data-oir-sample
        onClick={() => {
          tocarPedazo(ronda.disco, 0, duraDisco(ronda.disco))
          setOido(true)
        }}
        className="flex min-h-14 items-center gap-3 self-start rounded-2xl border border-zinc-200 bg-white px-5 text-base font-semibold text-zinc-800"
      >
        <Bocina className="size-6" />
        Oír el sample
      </Pulsable>
      <Piano
        key={r}
        startOctave={3}
        octaves={2}
        octavaInicial={ronda.octava}
        compacto
        onNoteOn={(n) => {
          if (resultado) return
          setTocada(n)
          limpiar()
        }}
        marcadas={tocada && !resultado ? [tocada] : []}
        estados={resultado ? { [resultado === 'bien' ? tocada : ronda.nota]: resultado === 'bien' ? 'bien' : 'mal' } : undefined}
        senalar={senal}
      />
    </div>
  )
}
