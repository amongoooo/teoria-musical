// DINÁMICA FINA (P2.6; propuesta aprobada: https://claude.ai/artifact/2n4R1ju2wxwcQRqBFHqVoT): tres efectos que el
// navegador no trae y que aquí se hacen muestra a muestra en un AudioWorklet:
//  - TRANSITORIO (transient shaper): sube o baja el GOLPE (ataque) y la COLA (sustain) de cada sonido, sin umbral: trata
//    igual a los golpes fuertes y a los suaves. Dos pares de seguidores de envolvente: rápido contra lento al subir (el
//    golpe) y largo contra corto al bajar (la cola).
//  - PUERTA (gate y expansor): debajo del UMBRAL baja el sonido `rango` dB (−80 = gate, se cierra; −10 = expansor),
//    con ataque, hold y release, e histéresis de 3 dB para que no castañetee.
//  - DEESSER: un compresor que solo escucha desde `frecuencia` (pasa-altos) y solo baja esa banda (banda partida):
//    las eses bajan y el resto de la voz queda igual.
//  - BITS (P2.9): menos bits (los escalones) y menos muestras por segundo (cada muestra se queda quieta un rato); lo usa
//    el efecto `color` (audio/color.js).
//  - LLAVE (P2.10, sidechain): un compresor que escucha a OTRO canal (la segunda entrada del worklet). Cada golpe de la
//    llave lo dispara: baja en `ataque` y vuelve en `release` con forma de curva. Cuánto baja: `baja` (dB) o, sin ella,
//    lo que sale del `umbral` y el `ratio` con la fuerza de ese golpe. Con `sigue`, se queda abajo mientras la llave
//    siga por encima del umbral (la voz que aparta su propia reverb). La misma cuenta, dibujada: theory/sidechain.js.
//  - MODULA (P2.11): un LFO que mueve el volumen, el lado, un filtro, una copia retrasada (vibrato, flanger, chorus) o los
//    huecos de un phaser. Va aquí porque el delay del navegador no deja una copia con feedback a menos de 3 ms. Los
//    números que recibe salen de `ajustesModula` (theory/modulacion.js), los mismos del dibujo. Informa su `fase`.
// Con `quita: true` suena solo LO QUE QUITA el efecto (el «Delta» o «Listen» de los plugins).
// El procesador informa ~80 veces por segundo de lo que hace (`estado`): nivel que entra (el del detector), nivel que
// sale, la ganancia (dB, transitorio), si la puerta está abierta y cuánto baja (de-esser).
//
// La lógica vive en `definirProcesador`, una función sin nada de fuera: se convierte en texto para el worklet (Blob) y
// las pruebas de node la llaman con un `registerProcessor` falso (docs/pruebas/dinamica-fina.mjs).
import * as Tone from 'tone'

/** El nombre del procesador en el worklet. */
export const NOMBRE_PROCESADOR = 'dinamica-fina'

/**
 * Define la clase del procesador y la registra. `Base` = AudioWorkletProcessor; `sr` = sample rate.
 * Devuelve la clase (para probarla en node).
 */
export function definirProcesador(registrar, Base, sr) {
  const coef = (s) => Math.exp(-1 / (Math.max(1e-5, s) * sr))
  const aDb = (x) => 20 * Math.log10(Math.max(x, 1e-6))
  const deDb = (db) => Math.pow(10, db / 20)

  class DinamicaFina extends Base {
    constructor(opciones) {
      super()
      const o = (opciones && opciones.processorOptions) || {}
      this.modo = o.modo || 'transitorio'
      this.v = {}
      this.quita = false
      this.poner(o.valores || {})
      this.quita = Boolean(o.quita)
      // Seguidores (transitorio: f, l = golpe; largo, corto = cola; puerta y deesser: e).
      this.f = 0
      this.l = 0
      this.largo = 0
      this.corto = 0
      this.e = 0
      this.g = 1
      this.abierta = false
      this.hold = 0
      // Pasa-altos del de-esser (un estado por canal).
      this.hp = [[0, 0, 0, 0], [0, 0, 0, 0]]
      // Lo que se informa (máximos de la ventana).
      this.cuenta = 0
      this.mEntra = 0
      this.mSale = 0
      this.mGan = 0
      this.mRed = 0
      this.vivo = true
      // Bits: la muestra que se quedó quieta (por canal) y cuánto lleva.
      this.quieta = [0, 0]
      this.fase = 1
      // Llave: sus dos seguidores, muestras desde el último golpe, de dónde venía, cuánto baja ese golpe y cuánto baja ya.
      this.kf = 0
      this.kl = 0
      this.t = 1e9
      this.desde = 0
      this.red = 0
      this.r = 0
      this.pico = 0
      // Modula: la vuelta del LFO, la línea de retraso de cada canal (0,4 s) y los estados de los filtros.
      this.lfo = 0
      if (this.modo === 'modula') {
        this.linea = [new Float32Array(Math.ceil(sr * 0.4)), new Float32Array(Math.ceil(sr * 0.4))]
        this.w = 0
        this.bajos = [[0, 0], [0, 0]]
        this.svf = [[0, 0], [0, 0]]
        this.etapas = [0, 1].map(() => Array.from({ length: 6 }, () => [0, 0]))
        this.vuelve = [0, 0]
        this.suave = { ...this.m }
      }
      // Coeficientes [subida, bajada] de cada seguidor.
      this.k = {
        f: [coef(0.0005), coef(0.08)],
        l: [coef(0.02), coef(0.08)],
        largo: [coef(0.0005), coef(0.35)],
        corto: [coef(0.0005), coef(0.05)],
        puerta: [coef(0.0005), coef(0.03)],
        banda: [coef(0.001), coef(0.06)],
        kf: [coef(0.0001), coef(0.04)],
        kl: [coef(0.03), coef(0.03)],
      }
      if (this.port) {
        this.port.onmessage = (ev) => {
          const d = ev.data || {}
          if (d.fin) this.vivo = false
          if (d.valores) this.poner(d.valores)
          if (d.quita !== undefined) this.quita = Boolean(d.quita)
        }
      }
    }

    poner(valores) {
      Object.assign(this.v, valores)
      const v = this.v
      if (this.modo === 'transitorio') {
        this.profundidad = v.profundidad ?? 15
        this.ataque = (v.ataque ?? 0) / 100
        this.sustain = (v.sustain ?? 0) / 100
        this.salida = deDb(v.salida ?? 0)
      } else if (this.modo === 'puerta') {
        this.umbral = v.umbral ?? -40
        this.cerrada = deDb(v.rango ?? -80)
        this.ca = coef(v.ataque ?? 0.0008)
        this.cr = coef(v.release ?? 0.08)
        this.holdN = Math.round((v.hold ?? 0.03) * sr)
      } else if (this.modo === 'bits') {
        this.q = Math.pow(2, (v.bits ?? 16) - 1)
        this.avance = Math.min(1, (v.muestreo ?? sr) / sr)
        this.mezcla = v.mezcla ?? 1
        this.pre = v.pre ?? 1
      } else if (this.modo === 'modula') {
        this.m = { velocidad: 0, prof: 0, ms: 0, vaiven: 0, feedback: 0, seco: 1, mojado: 0, salida: 1, desfase: 0, graves: 0, centro: 1000, octavas: 0, ...v }
        this.kGraves = this.m.graves ? 1 - Math.exp((-2 * Math.PI * this.m.graves) / sr) : 0
      } else if (this.modo === 'llave') {
        this.umbral = v.umbral ?? -24
        this.ratio = Math.max(1, v.ratio ?? 4)
        this.baja = v.baja ?? null
        this.nAtaque = Math.max(1, (v.ataque ?? 0.005) * sr)
        this.nRelease = Math.max(1, (v.release ?? 0.3) * sr)
        this.sigue = Boolean(v.sigue)
        this.salida = deDb(v.salida ?? 0)
      } else {
        this.umbral = v.umbral ?? -24
        this.ratio = Math.max(1, v.ratio ?? 6)
        this.maxRed = v.maximo ?? 20
        const w = (2 * Math.PI * Math.min(v.frecuencia ?? 6000, sr * 0.45)) / sr
        const al = Math.sin(w) / (2 * 0.7071)
        const c = Math.cos(w)
        const a0 = 1 + al
        this.b = [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, (-2 * c) / a0, (1 - al) / a0]
      }
    }

    process(inputs, outputs) {
      const entrada = inputs[0]
      const salida = outputs[0]
      if (!salida || !salida.length) return this.vivo
      const n = salida[0].length
      const canales = salida.length
      const x = (ch, i) => {
        if (!entrada || !entrada.length) return 0
        const c = entrada[Math.min(ch, entrada.length - 1)]
        return c ? c[i] : 0
      }
      for (let i = 0; i < n; i++) {
        if (this.modo === 'bits') {
          this.fase += this.avance
          const nueva = this.fase >= 1
          if (nueva) this.fase -= 1
          for (let ch = 0; ch < canales; ch++) {
            const xi = x(ch, i) * this.pre
            if (nueva) this.quieta[ch] = Math.round(xi * this.q) / this.q
            salida[ch][i] = (1 - this.mezcla) * xi + this.mezcla * this.quieta[ch]
          }
          continue
        }
        if (this.modo === 'modula') {
          const { m, suave } = this
          // Lo que se gira llega en ~30 ms (un salto en el retraso truena).
          for (const c of ['prof', 'ms', 'vaiven', 'feedback', 'seco', 'mojado', 'salida', 'octavas']) suave[c] += (m[c] - suave[c]) * 0.0008
          this.lfo += m.velocidad / sr
          if (this.lfo >= 1) this.lfo -= 1
          for (let ch = 0; ch < canales; ch++) salida[ch][i] = this.modular(x(ch, i), ch, Math.sin(2 * Math.PI * (this.lfo + ch * m.desfase)))
          this.w = (this.w + 1) % this.linea[0].length
          continue
        }
        if (this.modo === 'llave') {
          const llave = inputs[1]
          let k = 0
          if (llave) for (let ch = 0; ch < llave.length; ch++) k = Math.max(k, Math.abs(llave[ch][i]))
          this.kf = this.seguir(this.kf, k, this.k.kf)
          this.kl = this.seguir(this.kl, this.kf, this.k.kl)
          const nivel = aDb(this.kf)
          // Un golpe nuevo: el seguidor rápido se despega del lento (45 ms después del anterior, como pronto).
          if (this.t > 0.045 * sr && nivel > (this.baja === null ? this.umbral : -45) && this.kf > this.kl * 1.5) {
            this.t = 0
            this.desde = this.r
            this.pico = 0
          }
          // La fuerza del golpe se mide en sus primeros 12 ms (o todo el tiempo, si lo sigue).
          if (this.t < 0.012 * sr || (this.sigue && nivel > this.umbral)) {
            this.pico = this.sigue ? this.kf : Math.max(this.pico, k)
            this.red = this.baja ?? Math.min(40, Math.max(0, (aDb(this.pico) - this.umbral) * (1 - 1 / this.ratio)))
          }
          if (this.t < this.nAtaque) this.r = this.desde + ((this.red - this.desde) * this.t) / this.nAtaque
          else {
            const u = (this.t - this.nAtaque) / this.nRelease
            this.r = u >= 1 ? 0 : this.red * (0.5 + 0.5 * Math.cos(Math.PI * u))
          }
          if (!(this.sigue && nivel > this.umbral && this.t >= this.nAtaque)) this.t++
          const g = deDb(-this.r) * this.salida
          for (let ch = 0; ch < canales; ch++) {
            const xi = x(ch, i)
            salida[ch][i] = this.quita ? xi - xi * g : xi * g
          }
          this.mEntra = Math.max(this.mEntra, this.kf)
          this.mRed = Math.max(this.mRed, this.r)
          continue
        }
        // El detector, enlazado: el más alto de los canales.
        let m = 0
        for (let ch = 0; ch < canales; ch++) m = Math.max(m, Math.abs(x(ch, i)))
        if (this.modo === 'transitorio') {
          this.f = this.seguir(this.f, m, this.k.f)
          this.l = this.seguir(this.l, m, this.k.l)
          this.largo = this.seguir(this.largo, m, this.k.largo)
          this.corto = this.seguir(this.corto, m, this.k.corto)
          const a = Math.max(0, this.f - this.l) / (this.f + 1e-5)
          const s = Math.max(0, this.largo - this.corto) / (this.largo + 1e-5)
          const db = this.ataque * this.profundidad * a + this.sustain * this.profundidad * s
          const g = deDb(db) * this.salida
          let sale = 0
          for (let ch = 0; ch < canales; ch++) {
            const xi = x(ch, i)
            const y = xi * g
            salida[ch][i] = this.quita ? xi - y : y
            sale = Math.max(sale, Math.abs(y))
          }
          this.mEntra = Math.max(this.mEntra, m)
          this.mSale = Math.max(this.mSale, sale)
          if (Math.abs(db) > Math.abs(this.mGan)) this.mGan = db
        } else if (this.modo === 'puerta') {
          this.e = this.seguir(this.e, m, this.k.puerta)
          const nivel = aDb(this.e)
          if (nivel > this.umbral) {
            this.abierta = true
            this.hold = this.holdN
          } else if (this.hold > 0) this.hold--
          else if (nivel < this.umbral - 3) this.abierta = false
          const meta = this.abierta ? 1 : this.cerrada
          const c = meta > this.g ? this.ca : this.cr
          this.g = c * this.g + (1 - c) * meta
          let sale = 0
          for (let ch = 0; ch < canales; ch++) {
            const xi = x(ch, i)
            const y = xi * this.g
            salida[ch][i] = this.quita ? xi - y : y
            sale = Math.max(sale, Math.abs(y))
          }
          this.mEntra = Math.max(this.mEntra, this.e)
          this.mSale = Math.max(this.mSale, sale)
          this.mGan = Math.max(this.mGan, this.abierta ? 1 : 0)
        } else {
          // De-esser: el pasa-altos de cada canal; el detector, sobre la banda.
          const [b0, b1, b2, a1, a2] = this.b
          const altas = []
          let mb = 0
          for (let ch = 0; ch < canales; ch++) {
            const s = this.hp[ch] || (this.hp[ch] = [0, 0, 0, 0])
            const xi = x(ch, i)
            const y = b0 * xi + b1 * s[0] + b2 * s[1] - a1 * s[2] - a2 * s[3]
            s[1] = s[0]
            s[0] = xi
            s[3] = s[2]
            s[2] = y
            altas.push(y)
            mb = Math.max(mb, Math.abs(y))
          }
          this.e = this.seguir(this.e, mb, this.k.banda)
          const sobra = aDb(this.e) - this.umbral
          const red = sobra > 0 ? Math.min(this.maxRed, sobra * (1 - 1 / this.ratio)) : 0
          const g = deDb(-red)
          let sale = 0
          for (let ch = 0; ch < canales; ch++) {
            const xi = x(ch, i)
            const h = altas[ch]
            salida[ch][i] = this.quita ? h * (1 - g) : xi - h + h * g
            sale = Math.max(sale, Math.abs(h * g))
          }
          this.mEntra = Math.max(this.mEntra, this.e)
          this.mSale = Math.max(this.mSale, sale)
          this.mRed = Math.max(this.mRed, red)
        }
      }
      if (this.modo === 'bits') return this.vivo
      this.cuenta += n
      if (this.port && this.cuenta >= 512) {
        this.port.postMessage({ entra: aDb(this.mEntra), sale: aDb(this.mSale), ganancia: this.mGan, abierta: this.mGan > 0, reduccion: this.mRed, fase: this.lfo })
        this.cuenta = 0
        this.mEntra = 0
        this.mSale = 0
        this.mGan = 0
        this.mRed = 0
      }
      return this.vivo
    }

    /** Una muestra de un canal con el LFO en `s` (−1…1). */
    modular(xi, ch, s) {
      const v = this.suave
      const { clase, centro } = this.m
      if (clase === 'volumen') return xi * (1 - v.prof * (0.5 - 0.5 * s)) * v.salida
      if (clase === 'lado') return xi * Math.SQRT2 * (ch ? Math.sin(((v.prof * s + 1) * Math.PI) / 4) : Math.cos(((v.prof * s + 1) * Math.PI) / 4))
      if (clase === 'filtro' || clase === 'phaser') {
        const G = Math.tan((Math.PI * Math.min(centro * Math.pow(2, v.octavas * s), sr * 0.45)) / sr)
        if (clase === 'filtro') {
          const e = this.svf[ch]
          const h = (xi - (0.7 + G) * e[0] - e[1]) / (1 + G * (G + 0.7))
          const bp = G * h + e[0]
          const lp = G * bp + e[1]
          e[0] = G * h + bp
          e[1] = G * bp + lp
          return lp
        }
        const a = (G - 1) / (G + 1)
        let y = xi + v.feedback * this.vuelve[ch]
        for (const e of this.etapas[ch]) {
          const z = a * y + e[0] - a * e[1]
          e[0] = y
          e[1] = z
          y = z
        }
        this.vuelve[ch] = y
        return v.salida * (v.seco * xi + v.mojado * y)
      }
      // La copia. Con `graves`, lo de abajo pasa sin tocar.
      let bajo = 0
      if (this.kGraves) {
        const b = this.bajos[ch]
        // Lo de arriba pasa por dos cortes seguidos (al chorus casi no le llega el 808); lo de abajo es el resto.
        b[0] += this.kGraves * (xi - b[0])
        const h = xi - b[0]
        b[1] += this.kGraves * (h - b[1])
        bajo = xi - (h - b[1])
      }
      const alto = xi - bajo
      const L = this.linea[ch]
      const d = Math.min(L.length - 2, Math.max(1, (Math.max(0.3, v.ms + v.vaiven * s) * sr) / 1000))
      const p = this.w - d + L.length
      const e = Math.floor(p)
      const copia = L[e % L.length] * (1 - (p - e)) + L[(e + 1) % L.length] * (p - e)
      L[this.w] = alto + v.feedback * copia
      return bajo + v.salida * (v.seco * alto + v.mojado * copia)
    }

    seguir(v, m, [sube, baja]) {
      const c = m > v ? sube : baja
      return c * v + (1 - c) * m
    }
  }
  registrar('dinamica-fina', DinamicaFina)
  return DinamicaFina
}

// ---------------------------------------------------------------------------
// Carga del worklet (una vez por contexto de audio: el de la app y cada Tone.Offline)
// ---------------------------------------------------------------------------

const cargas = new WeakMap()
let url = null

/** ¿El worklet ya está listo en este contexto? */
export function dinamicaLista(contexto = Tone.getContext()) {
  return cargas.get(contexto.rawContext)?.lista === true
}

/**
 * Carga el procesador en el contexto (por defecto el de la app; en Tone.Offline, el de esa pasada). Devuelve una
 * promesa que se cumple cuando está listo (o false si el navegador no tiene AudioWorklet: los efectos no hacen nada).
 */
export function cargarDinamicaFina(contexto = Tone.getContext()) {
  const raw = contexto.rawContext
  const previa = cargas.get(raw)
  if (previa) return previa.promesa
  const estado = { lista: false, promesa: null }
  cargas.set(raw, estado)
  try {
    if (!raw.audioWorklet) throw new Error('sin AudioWorklet')
    if (!url) {
      const codigo = `(${definirProcesador.toString()})(registerProcessor, AudioWorkletProcessor, sampleRate)`
      url = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' }))
    }
    estado.promesa = raw.audioWorklet.addModule(url).then(
      () => {
        estado.lista = true
        return true
      },
      (e) => {
        console.warn('No se pudo cargar la dinámica fina', e)
        return false
      },
    )
  } catch (e) {
    console.warn('No se pudo cargar la dinámica fina', e)
    estado.promesa = Promise.resolve(false)
  }
  return estado.promesa
}

/**
 * Un efecto de dinámica fina como par { entrada, salida } para la cadena de audio/efectos.js. Si el worklet aún no está
 * listo, pasa el sonido tal cual y se cambia solo cuando carga. `estado()` = lo último que informó el procesador.
 * `llave` (P2.10) = el nodo al que escucha el sidechain: entra por la segunda entrada del worklet y no suena.
 */
export function crearDinamicaFina(modo, valores, llave = null) {
  const contexto = Tone.getContext()
  const entrada = new Tone.Gain()
  const salida = new Tone.Gain()
  entrada.connect(salida)
  const toma = llave ? new Tone.Gain() : null
  if (toma) llave.connect(toma)
  let nodo = null
  let quita = false
  let actuales = { ...valores }
  let vivo = true
  let ultimo = { entra: -Infinity, sale: -Infinity, ganancia: 0, abierta: true, reduccion: 0 }
  const montar = () => {
    if (!vivo || nodo) return
    try {
      nodo = contexto.createAudioWorkletNode(NOMBRE_PROCESADOR, {
        numberOfInputs: toma ? 2 : 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: { modo, valores: actuales, quita },
      })
      nodo.port.onmessage = (ev) => (ultimo = ev.data)
      entrada.disconnect()
      entrada.connect(nodo)
      Tone.connect(nodo, salida)
      if (toma) Tone.connect(toma, nodo, 0, 1)
    } catch (e) {
      console.warn('Dinámica fina sin worklet', e)
      nodo = null
    }
  }
  if (dinamicaLista(contexto)) montar()
  else cargarDinamicaFina(contexto).then((ok) => ok && montar())
  return {
    entrada,
    salida,
    dinamica: modo,
    poner(v) {
      actuales = { ...actuales, ...v }
      nodo?.port.postMessage({ valores: v })
    },
    /** Que suene solo lo que quita (o todo otra vez). */
    soloQuita(si) {
      quita = Boolean(si)
      nodo?.port.postMessage({ quita })
    },
    estado: () => ultimo,
    dispose() {
      vivo = false
      if (nodo) {
        nodo.port.postMessage({ fin: true })
        nodo.port.onmessage = null
        try {
          nodo.disconnect()
        } catch {
          // ya desconectado
        }
      }
      if (toma) {
        try {
          llave.disconnect(toma)
        } catch {
          // ya desconectada
        }
        toma.dispose()
      }
      entrada.dispose()
      salida.dispose()
    },
  }
}
