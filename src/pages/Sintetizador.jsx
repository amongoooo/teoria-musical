import { motion } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { textoHz } from '../audio/efectos.js'
import { latenciaAudio, tiempoAudio } from '../audio/engine.js'
import { faseLfo } from '../audio/lfo.js'
import { ajustarOndas } from '../audio/ondas.js'
import { IconoPlay } from '../components/BotonSonido.jsx'
import Dibujo808 from '../components/Dibujo808.jsx'
import DibujoEnvolvente, { redondaTabla } from '../components/DibujoEnvolvente.jsx'
import DibujoFiltro from '../components/DibujoFiltro.jsx'
import DibujoLfo, { FormaLfo, destinoDe } from '../components/DibujoLfo.jsx'
import DibujoFm from '../components/DibujoFm.jsx'
import DibujoTabla from '../components/DibujoTabla.jsx'
import Perilla from '../components/Perilla.jsx'
import { PerillaGrande, Rieles } from '../components/PerillaMacro.jsx'
import TecladoSinte from '../components/TecladoSinte.jsx'
import { BotonTempo } from '../components/exercises/LfoEjercicio.jsx'
import { useBucleOnda } from '../components/useBucleOnda.js'
import { useOpciones } from '../progress/opciones.js'
import { useProgreso } from '../progress/progreso.js'
import { guardarSinte, leerSinte } from '../progress/sinte.js'
import { CUANTAS } from '../theory/capas.js'
import { PARTES, dePerilla, enPerilla, textoEnv } from '../theory/envolvente.js'
import { RANGO_CORTE } from '../theory/filtro.js'
import { CANTIDAD, DESTINOS_LFO, FORMAS_LFO, RANGO_HZ, aTempo, entraDePerilla, entraEnPerilla, perillaHz, textoEntra } from '../theory/lfo.js'
import { TABLAS } from '../theory/hojas.js'
import { RANGO_CANT, llegaA, redondaCant, textoCant } from '../theory/mueve.js'
import { GLIDE, RANGO_808, TARDA, que808 } from '../theory/ocho.js'
import { FORMAS_ONDA, NOMBRES_ONDA, dibujoOnda } from '../theory/ondas.js'
import { leerMotivo } from '../progress/melodia.js'
import { APAGADA, CON_FM, CON_LFO, CON_MUEVE, CON_PAD, CON_TABLA, CON_TOQUE, MAX_MIOS, OCTAVAS, OCTAVAS_CAPA, POS_FORMA, SEPARA_MAX, SONIDO, SONIDOS, TIEMPO_SINTE, VOCES_POCAS, armonicosSuma, esFm, esTabla, fraseMotivo, fraseSinte, ondaSinte, primeraFm, primeraTabla, queFrase, sumaOndas } from '../theory/sinte.js'
import { DESTINOS, MAX_RIELES, conEspacio, conRieles, efectosDe, girar, sumarRiel } from '../theory/macro.js'
import { cantEn } from '../theory/fm.js'
import { PROPORCIONES_SINTE } from '../theory/parejas.js'
import { posEn } from '../theory/tabla.js'
import HojaGuardar from '../components/HojaGuardar.jsx'
import Hoja from '../ui/Hoja.jsx'
import { claro, tinta } from '../ui/color.js'
import { itemLista, lista } from '../ui/movimiento.js'
import Pulsable from '../ui/Pulsable.jsx'
import { Check, ConFondo } from '../ui/Iconos.jsx'
import { BotonInicio } from '../ui/Volver.jsx'

const ACENTO = 'var(--color-produccion)'
const PESTANAS = [
  ['onda', 'Onda'],
  ['filtro', 'Filtro'],
  ['env', 'Envolvente'],
  ['lfo', 'LFO'],
  ['toque', 'Toque'],
]
const FILTROS = [
  ['bajos', 'Bajos'],
  ['altos', 'Altos'],
  ['banda', 'Banda'],
  ['hueco', 'Hueco'],
]
const TOCA = [
  ['melodia', 'Melodía'],
  ['acordes', 'Acordes'],
  ['motivo', 'Tu motivo'],
]
const caminoDe = (y, ancho, alto, m = 4) => y.map((v, i) => `${i ? 'L' : 'M'}${(m + (i / (y.length - 1)) * (ancho - 2 * m)).toFixed(1)} ${(alto / 2 - v * (alto / 2 - m)).toFixed(1)}`).join('')

/**
 * SINTETIZADOR (#/sintetizador; herramienta de Producción, se abre con la P3.4; propuesta aprobada:
 * https://claude.ai/artifact/WrjTkn3GrXFWRQbd9CvZwR): onda, filtro y envolvente en pestañas, con el teclado siempre a la vista. El
 * sonido de ahora y los guardados se quedan en el dispositivo (progress/sinte.js).
 * Con la P3.5 (https://claude.ai/artifact/HJX7nup1YbHfMRvMG9FHdm), la pestaña Envolvente mueve también el filtro.
 * Con la P3.6 (https://claude.ai/artifact/EqW5wwjWRoSnSaN8EhXfuK), una cuarta pestaña: el LFO.
 * Con la P3.7 (https://claude.ai/artifact/XK2fZndUGUpEKwv4dDHFYt), cada onda puede ser una tabla; la envolvente y el LFO pasan sus hojas.
 * Con la P3.8 (https://claude.ai/artifact/8GKRgtLKisXzKvhjtwG8ZD), también una pareja de FM; una envolvente mueve su cantidad.
 * Con la P3.9 (https://claude.ai/artifact/37WcT2QhGUFD1gUPwGvUbA), la pestaña Toque: golpe, cola, suciedad y glide.
 * Con la M3.3, «Tu motivo»: sus sonidos tocan tus cuatro compases (progress/melodia.js); sigue puesto al cambiar de sonido.
 * Con la P3.10 (https://claude.ai/artifact/NQQ8HfKQCA5FGmSMaTacCg), «Dedo» en Toque, «Lados» en Onda y otro sonido que acompaña.
 * Con la P3.13 (https://claude.ai/artifact/56m7L9MMSpFY8GSaGo8UNR), Toque lleva también la Macro (una perilla que mueve hasta tres cosas) y
 * el Espacio (la reverb y el eco de ese sonido; el que acompaña va seco).
 */
export default function Sintetizador() {
  const [{ actual: s, mios, fondo: idFondo }, setDatos] = useState(leerSinte)
  const [pestana, setPestana] = useState('env')
  // Tu motivo de la M3.3, si ya lo escribiste. Siempre el mismo objeto: así se sabe si cambió la frase.
  const [tuyo] = useState(() => {
    const m = leerMotivo()
    return m && fraseMotivo(m)
  })
  const toca = TOCA.filter(([id]) => tuyo || id !== 'motivo')
  const queToca = toca.some(([id]) => id === s.frase) ? s.frase : 'melodia'
  const { lecciones } = useProgreso()
  const { admin } = useOpciones()
  const conMueve = admin || Boolean(lecciones?.['13.5']?.completada)
  const conLfo = admin || Boolean(lecciones?.['13.6']?.completada)
  const conTabla = admin || Boolean(lecciones?.['13.7']?.completada)
  const conFm = admin || Boolean(lecciones?.['13.8']?.completada)
  const conToque = admin || Boolean(lecciones?.['13.9']?.completada)
  const conPad = admin || Boolean(lecciones?.['13.10']?.completada)
  const conMacro = admin || Boolean(lecciones?.['13.13']?.completada)
  const [parte, setParte] = useState(conMacro ? 'macro' : 'toque') // qué se ve en Toque
  const [va, setVa] = useState(() => destinoDe(s.lfo)) // a dónde va el LFO que se ve
  const [mira, setMira] = useState('volumen') // qué envolvente se ve
  const [cual, setCual] = useState(0) // la onda que se mueve
  const [guardando, setGuardando] = useState(false)
  const [eligiendo, setEligiendo] = useState(false) // quién acompaña
  const [tocas, setTocas] = useState(false) // con alguien de fondo, tocar el teclado calla la melodía de la app
  const [suenan, setSuenan] = useState([]) // teclas de la frase, encendidas
  const tecla = useRef(null) // la última que se tocó: { desde, dura }
  useEffect(() => {
    guardarSinte({ actual: s, mios, fondo: idFondo })
  }, [s, mios, idFondo])

  const fuera = [...(conMueve ? [] : CON_MUEVE), ...(conLfo ? [] : CON_LFO), ...(conTabla ? [] : CON_TABLA), ...(conFm ? [] : CON_FM), ...(conToque ? [] : CON_TOQUE), ...(conPad ? [] : CON_PAD)]
  const deFondo = (id) => (conPad && (mios.find((m) => m.id === id) ?? SONIDO[id])) || null
  const fondo = deFondo(idFondo)
  const fondoRef = useRef(fondo)
  fondoRef.current = fondo
  const onda = useMemo(() => ondaSinte(s), [s])
  const sonidoRef = useRef(s)
  sonidoRef.current = s
  const callada = Boolean(fondo && tocas)
  const deApp = useMemo(() => ({ ...onda, muda: callada }), [onda, callada])
  const bucle = useBucleOnda((o) => fraseSinte(sonidoRef.current, o, fondoRef.current, tuyo), deApp, () => {
    const v = callada ? null : bucleVivo.current()
    const notas = v && v.x < v.dura ? [].concat(v.nota) : []
    setSuenan((a) => (a.join() === notas.join() ? a : notas))
  }, () => (conEspacio(sonidoRef.current.espacio) ? efectosDe(sonidoRef.current.espacio) : null))
  const bucleVivo = useRef(bucle.vivo)
  bucleVivo.current = bucle.vivo
  useEffect(() => {
    if (bucle.sonando) return
    setSuenan([])
    setTocas(false)
  }, [bucle.sonando])

  /** Cambia algo del sonido; lo que esté sonando se mueve con él. */
  const cambiar = (n) => {
    // Al probar otro sonido, tu motivo sigue ahí.
    const nuevo = { ...s, ...n, ...(n.id && queToca === 'motivo' ? { frase: 'motivo' } : {}) }
    sonidoRef.current = nuevo
    setDatos((d) => ({ ...d, actual: nuevo }))
    ajustarOndas(ondaSinte(nuevo), 'melodia')
    if (nuevo.espacio !== s.espacio) moverEspacio(nuevo.espacio)
    // Al prender o apagar el LFO, el golpe o el glide cambia la frase.
    const otraFrase = queFrase(nuevo, Boolean(fondo), tuyo) !== queFrase(s, Boolean(fondo), tuyo)
    if ((n.octava !== undefined || n.id || otraFrase) && bucle.sonando) otraVez(ondaSinte(nuevo))
  }
  /** La reverb y el eco siguen a sus perillas. Si estaba seco, entran ahora; al volver a cero se quedan puestos, sin oírse, hasta la próxima. */
  const moverEspacio = (espacio) => {
    if (conEspacio(espacio)) bucle.ponerEfectos()
    efectosDe(espacio).forEach(({ mezcla }, i) => bucle.cadena.current?.poner(i, { mezcla }))
  }
  /** Gira la macro o cambia sus rieles: escribe en lo que mueve (así, cada pestaña enseña lo que suena). */
  const conMacroEn = ({ macro, filtro, toque, lfo, espacio }) => cambiar({ macro, filtro, toque, lfo, espacio })
  const otraVez = (con) => {
    if (bucle.sonando) bucle.alternar()
    bucle.empezar({ ...con, muda: callada })
  }
  const acompanar = (id) => {
    fondoRef.current = deFondo(id)
    setDatos((d) => ({ ...d, fondo: id }))
    setEligiendo(false)
    if (id || bucle.sonando) otraVez(onda)
  }
  const mover = (n) => cambiar({ mueve: { ...s.mueve, ...n } })
  /** Qué se ve en Envolvente: volumen, filtro, tabla o FM. */
  const vista = (mira === 'filtro' && conMueve) || (mira === 'tabla' && conTabla) || (mira === 'fm' && conFm) ? mira : 'volumen'
  /** La tabla que dibujan la envolvente y el LFO: la de la onda elegida o, si no lleva, la primera. */
  const queTabla = esTabla(s.capas[cual]) ? cual : primeraTabla(s.capas)
  const tabla = queTabla < 0 ? null : { hojas: s.capas[queTabla].tabla, pos: s.capas[queTabla].pos }
  const parteToque = !conMacro ? 'toque' : parte === 'toque' && !conToque ? 'macro' : parte
  const pasar = (n) => cambiar({ pasa: { ...s.pasa, ...n } })
  const queFm = esFm(s.capas[cual]) ? cual : primeraFm(s.capas)
  const brillar = (n) => cambiar({ fm: { ...s.fm, ...n } })
  /** La onda `i` se vuelve la tabla Básica, parada en la forma que tenía (suena igual y ya se puede mover), o una pareja de FM. */
  const volver = (i, en) => cambiar({ capas: s.capas.map((c, j) => (j === i ? en(c) : c)) })
  const prendida = Math.max(0, s.capas.findIndex((c) => c.nivel >= APAGADA))
  const sinTabla = <Poner id="tabla" onPoner={() => volver(prendida, enTabla)}>Tabla en la Onda {prendida + 1}</Poner>
  const elegir = (x) => {
    cambiar(x)
    setCual(0)
    setVa(destinoDe(x.lfo))
    if (!bucle.sonando) bucle.empezar(ondaSinte(x))
  }

  const vivo = useCallback(() => {
    const k = tecla.current
    if (k) {
      const x = tiempoAudio() - latenciaAudio() - k.desde
      if (k.dura === null || x < k.dura + sonidoRef.current.env.r) return { x: Math.max(0, x), dura: k.dura ?? Infinity, desde: k.desde }
    }
    return bucleVivo.current()
  }, [])

  return (
    <motion.main variants={lista} initial="oculta" animate="visible" className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-2 px-5 pt-3 pb-10 sm:gap-3 sm:pt-8" data-sintetizador={s.id}>
      <motion.header variants={itemLista} className="flex items-center gap-3">
        <BotonInicio />
        <h1 className="min-w-0 flex-1 truncate font-titulo text-2xl font-bold tracking-tight">Sintetizador</h1>
        <Pulsable onClick={() => setGuardando(true)} data-guardar className="min-h-11 rounded-full bg-zinc-900 px-4 text-base font-semibold text-white">
          Guardar
        </Pulsable>
      </motion.header>

      <motion.div variants={itemLista}>
        <Sonidos mios={mios} fuera={fuera} elegido={s.id} onElegir={elegir} />
      </motion.div>

      <motion.div variants={itemLista} className="flex gap-1 rounded-2xl bg-zinc-100 p-1" role="tablist" aria-label="Partes del sonido">
        {PESTANAS.filter(([id]) => (id !== 'lfo' || conLfo) && (id !== 'toque' || conToque || conMacro)).map(([id, texto]) => (
          <Pulsable
            key={id}
            role="tab"
            aria-selected={pestana === id}
            data-pestana={id}
            onClick={() => setPestana(id)}
            className={`min-h-11 flex-auto rounded-xl px-1.5 text-base font-semibold transition-colors duration-200 ${pestana === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
          >
            {texto}
          </Pulsable>
        ))}
      </motion.div>

      <motion.section variants={itemLista} className={`flex flex-col rounded-3xl border border-zinc-200 bg-white p-3 ${pestana === 'onda' && conPad ? 'gap-2' : 'gap-3'}`} data-panel={pestana}>
        {pestana === 'onda' && <PanelOnda s={s} conPad={conPad} conTabla={conTabla} conFm={conFm} vivo={vivo} cual={cual} setCual={setCual} onCapas={(capas) => cambiar({ capas })} />}
        {pestana === 'filtro' && <PanelFiltro s={s} vivo={vivo} onFiltro={(f) => cambiar({ filtro: { ...s.filtro, ...f } })} />}
        {pestana === 'toque' && conMacro && (
          <div className="flex gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Partes del toque">
            {[...(conToque ? [['toque', 'Toque']] : []), ['macro', 'Macro'], ['espacio', 'Espacio']].map(([id, texto]) => (
              <Pulsable key={id} data-parte-toque={id} aria-pressed={parteToque === id} onClick={() => setParte(id)} className={`min-h-11 flex-1 rounded-xl text-base font-semibold ${parteToque === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
                {texto}
              </Pulsable>
            ))}
          </div>
        )}
        {pestana === 'toque' && parteToque === 'macro' && <PanelMacro s={s} onGirar={(v) => conMacroEn(girar(s, v))} onSumar={(que) => conMacroEn(sumarRiel(s, que))} onRieles={(l) => conMacroEn(conRieles(s, l))} />}
        {pestana === 'toque' && parteToque === 'espacio' && <PanelEspacio s={s} onEspacio={(n) => cambiar({ espacio: { ...s.espacio, ...n } })} />}
        {pestana === 'toque' && parteToque === 'toque' && <PanelToque s={s} baja={conMacro} conPad={conPad} vivo={vivo} onToque={(n) => cambiar({ toque: { ...s.toque, ...n } })} onCola={(d) => cambiar({ env: { ...s.env, d } })} />}
        {pestana === 'lfo' && <PanelLfo s={s} conTabla={conTabla} tabla={tabla} sinTabla={sinTabla} va={va} setVa={setVa} vivo={vivo} onLfo={(n) => cambiar({ lfo: { ...s.lfo, ...n } })} />}
        {pestana === 'env' && (conMueve || conTabla || conFm) && (
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Qué mueve la envolvente">
              {[
                ['volumen', 'Volumen'],
                ...(conMueve ? [['filtro', 'Filtro', s.mueve.cant, textoCant]] : []),
                ...(conTabla ? [['tabla', 'Tabla', tabla && s.pasa.cant, CANTIDAD.tabla.texto]] : []),
                ...(conFm ? [['fm', 'FM', queFm >= 0 && s.fm.cant, CANTIDAD.tabla.texto]] : []),
              ].map(([id, texto, cuanto, escribir]) => (
                <Pulsable key={id} data-mira={id} aria-pressed={vista === id} onClick={() => setMira(id)} className={`flex min-h-11 flex-auto flex-col items-center justify-center rounded-xl px-1 text-base font-semibold leading-tight ${vista === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
                  {texto}
                  {escribir && (
                    <span className="font-dato text-xs font-medium" style={cuanto ? { color: tinta(ACENTO) } : undefined}>
                      {cuanto ? escribir(cuanto) : '—'}
                    </span>
                  )}
                </Pulsable>
              ))}
            </div>
            {/* La cantidad: su número va en la pestaña. */}
            {vista === 'filtro' && (
              <Perilla sola id="cant" etiqueta="Cantidad" color={ACENTO} centro paso={0.02} valor={0.5 + s.mueve.cant / (2 * RANGO_CANT)} texto={textoCant(s.mueve.cant)} onCambio={(p) => mover({ cant: redondaCant((p - 0.5) * 2 * RANGO_CANT) })} />
            )}
            {vista === 'tabla' && tabla && <CantidadSola cant={s.pasa.cant} onCant={(cant) => pasar({ cant })} />}
            {vista === 'fm' && queFm >= 0 && <CantidadSola cant={s.fm.cant} onCant={(cant) => brillar({ cant })} />}
          </div>
        )}
        {pestana === 'env' && vista === 'tabla' && !tabla && sinTabla}
        {pestana === 'env' && vista === 'tabla' && tabla && (
          <>
            <DibujoEnvolvente env={s.pasa} tabla={tabla} vol={s.env} partes={['a', 'd', 's', 'r', 'cant']} color={ACENTO} vivo={vivo} onEnv={pasar} />
            <Perillas>
              {Object.entries(PARTES).map(([k, texto]) => (
                <Perilla key={k} id={`tabla-${k}`} etiqueta={texto} color={ACENTO} paso={0.01} valor={enPerilla(k, s.pasa[k])} texto={textoEnv(k, s.pasa[k])} onCambio={(p) => pasar({ [k]: dePerilla(k, p) })} />
              ))}
            </Perillas>
          </>
        )}
        {pestana === 'env' && vista === 'fm' && queFm < 0 && (
          <Poner id="fm" onPoner={() => volver(prendida, enPareja)}>
            FM en la Onda {prendida + 1}
          </Poner>
        )}
        {pestana === 'env' && vista === 'fm' && queFm >= 0 && (
          <>
            <DibujoEnvolvente env={s.fm} fm={s.capas[queFm].fm.cant} vol={s.env} partes={['a', 'd', 's', 'r', 'cant']} color={ACENTO} vivo={vivo} onEnv={brillar} />
            <Perillas>
              {Object.entries(PARTES).map(([k, texto]) => (
                <Perilla key={k} id={`fm-${k}`} etiqueta={texto} color={ACENTO} paso={0.01} valor={enPerilla(k, s.fm[k])} texto={textoEnv(k, s.fm[k])} onCambio={(p) => brillar({ [k]: dePerilla(k, p) })} />
              ))}
            </Perillas>
          </>
        )}
        {pestana === 'env' && vista === 'filtro' && (
          <>
            <DibujoEnvolvente env={s.mueve} corte={s.filtro.corte} vol={s.env} partes={['a', 'd', 's', 'r', 'cant']} color={ACENTO} vivo={vivo} onEnv={mover} />
            <Perillas>
              {Object.entries(PARTES).map(([k, texto]) => (
                <Perilla key={k} id={`filtro-${k}`} etiqueta={texto} color={ACENTO} paso={0.01} valor={enPerilla(k, s.mueve[k])} texto={textoEnv(k, s.mueve[k])} onCambio={(p) => mover({ [k]: dePerilla(k, p) })} />
              ))}
            </Perillas>
          </>
        )}
        {pestana === 'env' && vista === 'volumen' && (
          <>
            <DibujoEnvolvente env={s.env} partes={['a', 'd', 's', 'r']} color={ACENTO} vivo={vivo} onEnv={(n) => cambiar({ env: { ...s.env, ...n } })} />
            <Perillas>
              {Object.entries(PARTES).map(([k, texto]) => (
                <Perilla key={k} id={k} etiqueta={texto} color={ACENTO} paso={0.01} valor={enPerilla(k, s.env[k])} texto={textoEnv(k, s.env[k])} onCambio={(p) => cambiar({ env: { ...s.env, [k]: dePerilla(k, p) } })} />
              ))}
            </Perillas>
          </>
        )}
      </motion.section>

      <motion.div variants={itemLista} className="flex items-center gap-2">
        <Pulsable
          onClick={bucle.alternar}
          data-panel-play
          aria-pressed={bucle.sonando}
          aria-label={bucle.sonando ? 'Parar' : 'Reproducir'}
          className={`grid size-12 shrink-0 place-items-center rounded-2xl border transition-colors duration-200 ${bucle.sonando ? 'border-sky-300 bg-sky-50 text-sky-900' : 'border-zinc-200 bg-white text-zinc-800'}`}
        >
          <IconoPlay sonando={bucle.sonando} />
        </Pulsable>
        {conPad && (
          <Pulsable
            onClick={() => setEligiendo(true)}
            data-acompana={fondo?.id ?? ''}
            aria-label={fondo ? `Acompaña: ${fondo.nombre}` : 'Acompaña'}
            className="grid size-12 shrink-0 place-items-center rounded-2xl border border-zinc-200 bg-white text-zinc-800"
            style={fondo ? { borderColor: tinta(ACENTO), background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
          >
            <ConFondo className="size-6" />
          </Pulsable>
        )}
        {conPad || tuyo ? (
          // Uno solo, para que quepa «Acompaña»: tocarlo pasa al que sigue.
          <Pulsable data-frase={queToca} aria-label={`Toca ${{ melodia: 'la melodía', acordes: 'acordes', motivo: 'tu motivo' }[queToca]}. Cambiar`} onClick={() => cambiar({ frase: toca[(toca.findIndex(([id]) => id === queToca) + 1) % toca.length][0] })} className="flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl bg-zinc-100 text-base font-semibold leading-none text-zinc-900">
            {toca.find(([id]) => id === queToca)[1]}
            <span className="flex gap-1" aria-hidden>
              {toca.map(([id]) => (
                <span key={id} className={`size-1.5 rounded-full ${queToca === id ? 'bg-zinc-800' : 'bg-zinc-300'}`} />
              ))}
            </span>
          </Pulsable>
        ) : (
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Qué toca">
            {toca.map(([id, texto]) => (
              <Pulsable key={id} data-frase={id} aria-pressed={queToca === id} onClick={() => cambiar({ frase: id })} className={`min-h-11 rounded-xl text-base font-semibold ${queToca === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
                {texto}
              </Pulsable>
            ))}
          </div>
        )}
        <div className="flex shrink-0 items-center" role="group" aria-label="Octava">
          <Pulsable onClick={() => cambiar({ octava: s.octava - 1 })} disabled={s.octava <= OCTAVAS[0]} aria-label="Octava abajo" data-octava-menos className="grid size-11 place-items-center rounded-full text-2xl text-zinc-700 disabled:text-zinc-300">
            ‹
          </Pulsable>
          <span className="w-9 text-center font-dato text-base font-medium text-zinc-700" data-octava={s.octava}>
            Do{s.octava}
          </span>
          <Pulsable onClick={() => cambiar({ octava: s.octava + 1 })} disabled={s.octava >= OCTAVAS[1]} aria-label="Octava arriba" data-octava-mas className="grid size-11 place-items-center rounded-full text-2xl text-zinc-700 disabled:text-zinc-300">
            ›
          </Pulsable>
        </div>
      </motion.div>

      <motion.div variants={itemLista}>
        <TecladoSinte octava={s.octava} onda={onda} suenan={suenan} ultima={tecla} alTocar={bucle.ponerEfectos} onGesto={(que) => que === 'toca' && fondo && bucle.sonando && setTocas(true)} />
      </motion.div>

      <Hoja abierta={eligiendo} onCerrar={() => setEligiendo(false)} etiqueta="Acompaña">
        <Acompana mios={mios} fuera={fuera} elegido={fondo?.id ?? null} frase={queToca === 'acordes' ? 'acordes' : 'melodia'} onElegir={acompanar} />
      </Hoja>

      <HojaGuardar
        abierta={guardando}
        onCerrar={() => setGuardando(false)}
        que="sonido"
        maximo={MAX_MIOS}
        actual={s}
        mios={mios}
        onGuardar={(id, nombre) => {
          const listo = { ...s, id, nombre }
          setDatos({ fondo: idFondo, actual: listo, mios: mios.some((m) => m.id === id) ? mios.map((m) => (m.id === id ? listo : m)) : [...mios, listo] })
          setGuardando(false)
        }}
        onBorrar={() => {
          setDatos({ fondo: idFondo === s.id ? null : idFondo, actual: { ...s, id: 'vacio', nombre: 'Vacío' }, mios: mios.filter((m) => m.id !== s.id) })
          setGuardando(false)
        }}
      />
    </motion.main>
  )
}

/** Cuánto mueve la envolvente una tabla o una pareja (−100…+100 %). */
const CantidadSola = ({ cant, onCant }) => <Perilla sola id="cant" etiqueta="Cantidad" color={ACENTO} centro paso={0.02} valor={CANTIDAD.tabla.en(cant)} texto={CANTIDAD.tabla.texto(cant)} onCambio={(p) => onCant(redondaTabla(CANTIDAD.tabla.de(p)))} />

const Perillas = ({ juntas = false, children }) => <div className={`grid grid-cols-2 gap-x-2 ${juntas ? '' : 'gap-y-1'}`}>{children}</div>

/** Los sonidos en una fila que se desliza: su envolvente en chiquito y su nombre. Tocar uno lo carga y lo toca. */
function Sonidos({ mios, fuera, elegido, onElegir }) {
  const fila = useRef(null)
  useEffect(() => {
    const [f, el] = [fila.current, fila.current?.querySelector('[aria-pressed="true"]')]
    if (el) f.scrollTo({ left: el.offsetLeft - f.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' })
  }, [elegido, mios.length])
  return (
    <div ref={fila} className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]" role="group" aria-label="Sonidos">
      {[...mios, ...SONIDOS.filter((x) => !fuera.includes(x.id))].map((x) => (
        <Pulsable
          key={x.id}
          data-sonido={x.id}
          aria-pressed={elegido === x.id}
          onClick={() => onElegir(x)}
          className={`flex min-h-12 shrink-0 items-center gap-2 rounded-2xl border-2 py-1 pl-1 pr-3 text-base font-semibold ${elegido === x.id ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 bg-white text-zinc-700'}`}
        >
          <span className="w-14">
            <DibujoEnvolvente env={x.env} chica color={ACENTO} />
          </span>
          {x.nombre}
        </Pulsable>
      ))}
    </div>
  )
}

/** Quién acompaña: «Nadie» o cualquier sonido; primero los que suelen tocar lo que falta. */
function Acompana({ mios, fuera, elegido, frase, onElegir }) {
  const todos = [...mios, ...SONIDOS.filter((x) => !fuera.includes(x.id) && x.id !== 'vacio')]
  const orden = [...todos.filter((x) => x.frase !== frase), ...todos.filter((x) => x.frase === frase)]
  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-titulo text-2xl font-bold tracking-tight">¿Quién acompaña?</h2>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Sonidos">
        {[{ id: null, nombre: 'Nadie' }, ...orden].map((x) => (
          <Pulsable
            key={x.id ?? 'nadie'}
            data-fondo={x.id ?? 'nadie'}
            aria-pressed={elegido === x.id}
            onClick={() => onElegir(x.id)}
            className={`flex min-h-14 min-w-0 items-center gap-2 rounded-2xl border-2 px-3 text-left text-base font-semibold leading-tight ${elegido === x.id ? '' : 'border-zinc-200 bg-white text-zinc-800'}`}
            style={elegido === x.id ? { borderColor: tinta(ACENTO), background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
          >
            {x.env && (
              <span className="w-10 shrink-0">
                <DibujoEnvolvente env={x.env} chica color={ACENTO} />
              </span>
            )}
            <span className="min-w-0 flex-1">{x.nombre}</span>
            {elegido === x.id && <Check className="size-5 shrink-0" />}
          </Pulsable>
        ))}
      </div>
    </div>
  )
}

const pocas = (c) => Math.min(c.voces, VOCES_POCAS.at(-1))
const enOnda = (c) => ({ ...c, tabla: null, fm: null })
const enTabla = (c) => ({ ...c, tabla: 'basica', pos: POS_FORMA[c.forma], voces: pocas(c), fm: null })
const enPareja = (c) => ({ ...c, tabla: null, fm: { r: 2, cant: 0.25 }, voces: pocas(c) })
/** Lo que puede ser una onda: [id, nombre, cómo se vuelve eso]. */
const MODOS = [
  ['onda', 'Onda', enOnda],
  ['tabla', 'Tabla', enTabla],
  ['fm', 'FM', enPareja],
]

/** Todavía no hay hojas que pasar (o pareja que mover): un botón la pone. */
function Poner({ id, onPoner, children }) {
  return (
    <Pulsable onClick={onPoner} data-poner={id} className="grid min-h-40 place-items-center rounded-2xl border-2 border-dashed border-zinc-300 px-4 text-lg font-semibold text-zinc-800">
      <span>
        <span aria-hidden>+ </span>
        {children}
      </span>
    </Pulsable>
  )
}

function PanelOnda({ s, conPad, conTabla, conFm, vivo, cual, setCual, onCapas }) {
  const { capas, pasa, lfo } = s
  const c = capas[cual]
  const voces = c.tabla || c.fm ? VOCES_POCAS : CUANTAS
  const modos = MODOS.filter(([id]) => id === 'onda' || (id === 'tabla' ? conTabla : conFm))
  const elige = modos.length > 1
  const modo = c.tabla ? 'tabla' : c.fm ? 'fm' : 'onda'
  const ponerFm = (n) => poner({ fm: { ...c.fm, ...n } })
  const brilla = c.fm && Math.max(0, Math.min(1, c.fm.cant + s.fm.cant))
  /** La cantidad de la pareja en la nota que se oye. */
  const cantidadEn = () => {
    const n = vivo()
    return n && s.fm.cant ? cantEn({}, { cant: c.fm.cant, mueve: s.fm }, n.x, n.dura) : null
  }
  const llega = Math.max(0, Math.min(1, c.pos + pasa.cant + lfo.tabla))
  /** Dónde va la tabla en la nota que se oye. */
  const vaEn = () => {
    const n = vivo()
    return n ? posEn({ tabla: { pos: c.pos, mueve: pasa }, lfo }, n.x, n.dura, faseLfo(lfo, n.desde)) : null
  }
  const poner = (n) => onCapas(capas.map((x, i) => (i === cual ? { ...x, ...n } : x)))
  const suma = useMemo(() => caminoDe(sumaOndas(capas), 300, 84, 10), [capas])
  return (
    <>
      {c.fm ? (
        <DibujoFm baja r={c.fm.r} cant={c.fm.cant} onPunto={ponerFm} lista={PROPORCIONES_SINTE} llega={Math.abs(brilla - c.fm.cant) > 0.02 ? brilla : null} vivo={cantidadEn} color={ACENTO} />
      ) : c.tabla ? (
        <DibujoTabla tabla={{ hojas: c.tabla }} pos={c.pos} onPos={(pos) => poner({ pos })} viaje={Math.abs(llega - c.pos) > 0.02 ? { de: c.pos, a: llega } : null} vivo={vaEn} baja color={ACENTO} />
      ) : (
        <svg viewBox="0 0 300 84" className="h-auto w-full rounded-xl bg-zinc-50" role="img" aria-label="La suma de tus ondas" data-suma>
          <path d={suma} fill="none" strokeWidth="3" strokeLinejoin="round" style={{ stroke: tinta(ACENTO) }} />
        </svg>
      )}
      <div className="flex gap-2">
        <div className={`grid grid-cols-3 gap-2 ${elige ? 'w-36 shrink-0' : 'flex-1'}`} role="group" aria-label="Ondas">
          {capas.map((x, i) => {
            const prendida = x.nivel >= APAGADA
            return (
              <Pulsable
                key={i}
                data-capa={i}
                aria-label={`${prendida ? '' : 'Prender '}Onda ${i + 1}`}
                aria-pressed={cual === i}
                onClick={() => {
                  setCual(i)
                  // Tocar una apagada la prende.
                  if (!prendida) onCapas(capas.map((y, j) => (j === i ? { ...y, nivel: 0.6 } : y)))
                }}
                className={`min-h-11 rounded-2xl border-2 text-base font-semibold ${cual === i ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : prendida ? 'border-zinc-200 bg-white text-zinc-700' : 'border-dashed border-zinc-300 text-zinc-500'}`}
              >
                {prendida ? '' : elige ? '+' : '+ '}
                {elige ? '' : 'Onda '}
                {i + 1}
              </Pulsable>
            )
          })}
        </div>
        {elige && (
          <div className="flex min-w-0 flex-1 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label={`Qué es la Onda ${cual + 1}`}>
            {modos.map(([id, texto, volver]) => (
              <Pulsable
                key={id}
                data-modo-onda={id}
                aria-pressed={modo === id}
                onClick={() => modo !== id && poner(volver(c))}
                className={`min-h-11 flex-auto whitespace-nowrap rounded-xl px-1 text-base font-semibold ${modo === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}
              >
                {texto}
              </Pulsable>
            ))}
          </div>
        )}
      </div>
      {!c.fm && (
        <div className="grid grid-cols-4 gap-2" role="group" aria-label={c.tabla ? 'Tabla' : 'Forma'}>
          {c.tabla &&
            Object.entries(TABLAS).map(([id, [texto]]) => (
              <Pulsable
                key={id}
                data-tabla={id}
                aria-pressed={c.tabla === id}
                onClick={() => poner({ tabla: id })}
                className={`min-h-12 rounded-2xl border-2 text-base font-semibold ${c.tabla === id ? '' : 'border-zinc-200 bg-white text-zinc-700'}`}
                style={c.tabla === id ? { borderColor: tinta(ACENTO), background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
              >
                {texto}
              </Pulsable>
            ))}
          {!c.tabla && FORMAS_ONDA.map((f) => (
            <Pulsable
              key={f}
              data-forma={f}
              aria-label={NOMBRES_ONDA[f]}
              aria-pressed={c.forma === f}
              onClick={() => poner({ forma: f })}
              className={`grid min-h-12 place-items-center rounded-2xl border-2 px-2 ${c.forma === f ? '' : 'border-zinc-200 bg-white'}`}
              style={c.forma === f ? { borderColor: tinta(ACENTO), background: claro(ACENTO) } : undefined}
            >
              <svg viewBox="0 0 48 24" className="w-full max-w-14" aria-hidden>
                <path d={caminoDe(dibujoOnda({ forma: f }, 1.5, 60), 48, 24, 3)} fill="none" strokeWidth="2.5" strokeLinejoin="round" style={{ stroke: c.forma === f ? tinta(ACENTO) : 'var(--color-zinc-500)' }} />
              </svg>
            </Pulsable>
          ))}
        </div>
      )}
      {/* Con «Lados» son tres filas: sin aire entre ellas, el teclado sigue a la vista. */}
      <Perillas juntas={conPad}>
        <Perilla id="nivel" etiqueta="Volumen" color={ACENTO} valor={c.nivel} onCambio={(nivel) => poner({ nivel })} />
        <Perilla id="octava" etiqueta="Octava" color={ACENTO} paso={0.25} valor={(c.octava + 2) / 4} texto={c.octava > 0 ? `+${c.octava}` : `${c.octava}`.replace('-', '−')} onCambio={(p) => poner({ octava: OCTAVAS_CAPA[Math.round(p * 4)] })} />
        <Perilla id="voces" etiqueta="Voces" color={ACENTO} paso={1 / (voces.length - 1)} valor={voces.indexOf(c.voces) / (voces.length - 1)} texto={`${c.voces}`} onCambio={(p) => poner({ voces: voces[Math.round(p * (voces.length - 1))] })} />
        <Perilla id="sep" etiqueta="Separar" color={ACENTO} paso={0.05} valor={c.sep / SEPARA_MAX} texto={c.voces === 1 ? '—' : `${Math.round(c.sep)} cents`} onCambio={(p) => poner({ sep: p * SEPARA_MAX })} />
        {conPad && <Perilla id="lado" etiqueta="Lados" color={ACENTO} paso={0.05} valor={c.lado} texto={c.voces === 1 ? '—' : c.lado ? `${Math.round(c.lado * 100)} %` : 'Al centro'} onCambio={(lado) => poner({ lado })} />}
      </Perillas>
    </>
  )
}

const [CORTE_MIN, CORTE_MAX] = RANGO_CORTE
const enCorte = (hz) => Math.max(0, Math.min(1, Math.log(hz / CORTE_MIN) / Math.log(CORTE_MAX / CORTE_MIN)))
function PanelFiltro({ s, vivo, onFiltro }) {
  const { filtro, capas, mueve, lfo, fm } = s
  const alcance = mueve.cant + lfo.filtro
  // Una pareja se dibuja con todo su brillo: quieta, casi siempre es una sola barra.
  const suma = useMemo(() => armonicosSuma(capas.map((c) => (c.fm ? { ...c, fm: { ...c.fm, cant: Math.min(1, c.fm.cant + Math.max(0, fm.cant)) } } : c))), [capas, fm.cant])
  return (
    <>
      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-zinc-100 p-1" role="group" aria-label="Tipo de filtro">
        {FILTROS.map(([id, texto]) => (
          <Pulsable key={id} data-tipo-filtro={id} aria-pressed={filtro.tipo === id} onClick={() => onFiltro({ tipo: id })} className={`min-h-11 rounded-xl text-base font-semibold ${filtro.tipo === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
            {texto}
          </Pulsable>
        ))}
      </div>
      {/* El dibujo va sin «seguir a la nota»: el punto marca justo el corte de la perilla. */}
      <DibujoFiltro valores={{ barras: suma.barras, sueltas: suma.sueltas, filtro: { ...filtro, sigue: 0 } }} mueve={mueve} lfo={lfo} vivo={vivo} hz={suma.hz} color={ACENTO} ambos onPunto={onFiltro} etiqueta="Corte y resonancia" />
      <Perillas>
        <Perilla id="corte" etiqueta="Corte" color={ACENTO} paso={0.01} valor={enCorte(filtro.corte)} hasta={Math.abs(alcance) > 0.05 ? enCorte(llegaA(filtro.corte, alcance)) : null} texto={textoHz(filtro.corte)} onCambio={(p) => onFiltro({ corte: CORTE_MIN * (CORTE_MAX / CORTE_MIN) ** p })} />
        <Perilla id="reso" etiqueta="Resonancia" color={ACENTO} paso={0.01} valor={filtro.reso} onCambio={(reso) => onFiltro({ reso })} />
        <Perilla id="sigue" etiqueta="Sigue la nota" color={ACENTO} valor={filtro.sigue} onCambio={(sigue) => onFiltro({ sigue })} />
        <div className="flex items-center gap-2" role="group" aria-label="Pendiente">
          {[12, 24].map((p) => (
            <Pulsable key={p} data-pend={p} aria-pressed={filtro.pend === p} onClick={() => onFiltro({ pend: p })} className={`min-h-11 flex-1 rounded-xl border-2 font-dato text-base font-medium ${filtro.pend === p ? 'border-zinc-900 bg-zinc-100 text-zinc-900' : 'border-zinc-200 text-zinc-600'}`}>
              {p} dB
            </Pulsable>
          ))}
        </div>
      </Perillas>
    </>
  )
}

/** El LFO: a dónde va (cada destino con su cantidad), su dibujo de un compás, su forma y sus perillas. */
function PanelLfo({ s, conTabla, tabla, sinTabla, va, setVa, vivo, onLfo }) {
  const { lfo, filtro } = s
  const T = TIEMPO_SINTE
  const velocidad = perillaHz(lfo, T)
  const { en, de, texto } = CANTIDAD[va]
  const rapido = (hz) => Math.max(RANGO_HZ[0], Math.min(RANGO_HZ[1], lfo.aTempo ? aTempo(hz, T) : hz))
  return (
    <>
      <div className={`grid gap-1 rounded-2xl bg-zinc-100 p-1 ${conTabla ? 'grid-cols-4' : 'grid-cols-3'}`} role="group" aria-label="Qué mueve el LFO">
        {Object.entries(DESTINOS_LFO).filter(([id]) => id !== 'tabla' || conTabla).map(([id, nombreDe]) => (
          <Pulsable key={id} data-destino-lfo={id} aria-pressed={va === id} onClick={() => setVa(id)} className={`flex min-h-11 flex-col items-center justify-center rounded-xl text-base font-semibold leading-tight ${va === id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'}`}>
            {nombreDe}
            <span className="font-dato text-xs font-medium" style={lfo[id] ? { color: tinta(ACENTO) } : undefined}>
              {lfo[id] ? CANTIDAD[id].texto(lfo[id]) : '—'}
            </span>
          </Pulsable>
        ))}
      </div>
      {va === 'tabla' && !tabla ? (
        sinTabla
      ) : (
        <DibujoLfo lfo={lfo} destino={va} corte={filtro.corte} tabla={tabla} tiempo={T} color={ACENTO} baja vivo={vivo} onCresta={({ hz, cant }) => onLfo({ hz: rapido(hz), [va]: cant })} />
      )}
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Forma del LFO">
        {FORMAS_LFO.map((f) => (
          <Pulsable
            key={f}
            data-forma-lfo={f}
            aria-label={NOMBRES_ONDA[f]}
            aria-pressed={lfo.forma === f}
            onClick={() => onLfo({ forma: f })}
            className={`grid min-h-11 place-items-center rounded-2xl border-2 px-2 ${lfo.forma === f ? '' : 'border-zinc-200 bg-white text-zinc-500'}`}
            style={lfo.forma === f ? { borderColor: tinta(ACENTO), background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
          >
            <FormaLfo forma={f} />
          </Pulsable>
        ))}
      </div>
      <Perillas>
        <Perilla id="hz" etiqueta="Velocidad" color={ACENTO} paso={velocidad.paso} valor={velocidad.valor} texto={velocidad.texto} onCambio={(p) => onLfo({ hz: velocidad.de(p) })} />
        <Perilla id="cuanto" etiqueta="Cantidad" color={ACENTO} centro={va === 'filtro' || va === 'tabla'} paso={0.01} valor={en(lfo[va])} texto={texto(lfo[va])} onCambio={(p) => onLfo({ [va]: de(p) })} />
        <Perilla id="entra" etiqueta="Entrada" color={ACENTO} paso={0.01} valor={entraEnPerilla(lfo.entra)} texto={textoEntra(lfo.entra)} onCambio={(p) => onLfo({ entra: entraDePerilla(p) })} />
        <div className="grid grid-cols-2 gap-1.5">
          <BotonTempo puesto={lfo.aTempo} onClick={() => onLfo(lfo.aTempo ? { aTempo: false } : { aTempo: true, hz: aTempo(lfo.hz, T) })} />
          <BotonTempo id="porNota" puesto={lfo.porNota} onClick={() => onLfo({ porNota: !lfo.porNota })}>
            Por nota
          </BotonTempo>
        </div>
      </Perillas>
    </>
  )
}

/** El toque (P3.9): golpe, cola, suciedad y glide. La cola es el decay de «Volumen». */
function PanelToque({ s, baja, conPad, vivo, onToque, onCola }) {
  const { toque, env } = s
  // El `dedo` del dibujo es otra cosa (cuándo se suelta la tecla): aquí no va.
  const ocho = { ...toque, dedo: undefined, cola: env.d, a: env.a, s: env.s }
  // Solo se llama «808» lo que lo es: un seno solo que se apaga.
  const suenan = s.capas.filter((c) => c.nivel >= APAGADA)
  const es808 = suenan.length === 1 && !suenan[0].tabla && !suenan[0].fm && suenan[0].forma === 'seno' && env.s < 0.1 && env.a < 0.03
  return (
    <>
      <Dibujo808
        ocho={ocho}
        nombre={es808 ? que808(ocho) : ''}
        mover={['golpe', 'cola', 'sucio']}
        baja={baja}
        color={ACENTO}
        vivo={vivo}
        onOcho={({ cola, ...n }) => (cola === undefined ? onToque(n) : onCola(cola))}
      />
      {/* Tres filas: sin aire entre ellas, el teclado sigue a la vista. */}
      <div className="grid grid-cols-2 gap-x-2">
        <Perilla id="golpe" etiqueta="Golpe" color={ACENTO} paso={1 / 48} valor={toque.semis / RANGO_808.semis[1]} texto={toque.semis ? `+${toque.semis}` : 'No'} onCambio={(p) => onToque({ semis: Math.round(p * RANGO_808.semis[1]) })} />
        <Perilla id="tarda" etiqueta="Tarda" color={ACENTO} paso={0.01} valor={TARDA.en(toque.t)} texto={toque.semis ? textoEnv('d', toque.t) : '—'} onCambio={(p) => onToque({ t: TARDA.de(p) })} />
        <Perilla id="cola" etiqueta="Cola" color={ACENTO} paso={0.01} valor={enPerilla('d', env.d)} texto={textoEnv('d', env.d)} onCambio={(p) => onCola(dePerilla('d', p))} />
        <Perilla id="sucio" etiqueta="Suciedad" color={ACENTO} paso={0.02} valor={toque.sucio} onCambio={(sucio) => onToque({ sucio })} />
        <Perilla id="glide" etiqueta="Glide" color={ACENTO} paso={0.05} valor={GLIDE.en(toque.glide)} texto={GLIDE.texto(toque.glide)} onCambio={(p) => onToque({ glide: GLIDE.de(p) })} />
        {conPad && <Perilla id="dedo" etiqueta="Dedo" color={ACENTO} paso={0.05} valor={toque.dedo} texto={toque.dedo ? `${Math.round(toque.dedo * 100)} %` : 'No'} onCambio={(dedo) => onToque({ dedo })} />}
      </div>
    </>
  )
}

/** La macro (P3.13): una perilla y hasta tres cosas que mueve, cada una con su 0 y su 100. */
function PanelMacro({ s, onGirar, onSumar, onRieles }) {
  const { valor, rieles } = s.macro
  const lleno = rieles.length >= MAX_RIELES
  return (
    <>
      <div className="flex items-center gap-3">
        <div className={rieles.length ? '' : 'pointer-events-none opacity-30'} inert={!rieles.length}>
          <PerillaGrande valor={rieles.length ? valor : 0} onValor={onGirar} color={ACENTO} className="w-28" />
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-1.5" role="group" aria-label="Qué mueve tu perilla">
          {Object.entries(DESTINOS).map(([que, { nombre, corto = nombre }]) => {
            const puesto = rieles.some((r) => r.que === que)
            return (
              <Pulsable
                key={que}
                data-destino-macro={que}
                aria-pressed={puesto}
                disabled={lleno && !puesto}
                onClick={() => (puesto ? onRieles(rieles.filter((r) => r.que !== que)) : onSumar(que))}
                className={`min-h-11 rounded-xl border-2 text-base font-semibold ${puesto ? '' : lleno ? 'border-zinc-200 text-zinc-400' : 'border-dashed border-zinc-300 text-zinc-700'}`}
                style={puesto ? { borderColor: tinta(ACENTO), background: claro(ACENTO), color: tinta(ACENTO) } : undefined}
              >
                {corto}
              </Pulsable>
            )
          })}
        </div>
      </div>
      {rieles.length > 0 && (
        <div>
          <Rieles juntos rieles={rieles} valor={valor} color={ACENTO} onRiel={(que, n) => onRieles(rieles.map((r) => (r.que === que ? { ...r, ...n } : r)))} />
        </div>
      )}
    </>
  )
}

/** El espacio de este sonido (P3.13): su reverb y su eco. */
function PanelEspacio({ s: { espacio }, onEspacio }) {
  const texto = (v) => (v > 0.005 ? `${Math.round(v * 100)} %` : 'No')
  return (
    <Perillas>
      <Perilla id="reverb" etiqueta="Reverb" color={ACENTO} valor={espacio.reverb} texto={texto(espacio.reverb)} onCambio={(reverb) => onEspacio({ reverb })} />
      <Perilla id="eco" etiqueta="Eco" color={ACENTO} valor={espacio.eco} texto={texto(espacio.eco)} onCambio={(eco) => onEspacio({ eco })} />
    </Perillas>
  )
}
