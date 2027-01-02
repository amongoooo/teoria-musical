// LAS PELOTITAS de Tu jarrón (#/jarron): una por beat, del color de su mes, 50 por jarra (un loop es una chica: la mitad
// de ancha, ocupa y vale la cuarta parte); las JARRAS (formas y vidrios que
// se abren con puntos: 1 beat = 1 punto) y la física con la que caen y se revuelven con el dedo. Sin dependencias.
// Coordenadas: x = 0 es el centro de la jarra; y = 0 es lo más alto y ALTO, el fondo.
export const ALTO = 130
/** Beats por jarra (aprobado: con uno por semana, casi un año). */
export const POR_JARRON = 50
/** Lo que vale y ocupa un loop (pedido del usuario, 2027-01-02: «más pequeños y valdrán menos»): cuatro hacen un beat. */
export const VALE_LOOP = 0.25

/**
 * Un color por MES, de enero a diciembre (los vecinos se distinguen). Es la única paleta de la app que no dice área ni
 * estado: dice cuándo.
 */
export const COLOR_MES = ['#40619f', '#9a83c9', '#e592a6', '#5aa88a', '#edc75c', '#ee8b45', '#d2503f', '#dcbb86', '#37898a', '#c26a3c', '#7d4b80', '#79b1d6']
/** El mes (0–11) de una fecha 'AAAA-MM-DD'. */
export const mesDe = (f) => Number(f.slice(5, 7)) - 1

// ——— Las jarras ———
/** Una curva suave que pasa por unos puntos [medio ancho, altura], de la boca al fondo (Catmull-Rom). */
function curva(puntos, partes = 7) {
  const p = (i) => puntos[Math.max(0, Math.min(puntos.length - 1, i))]
  const fin = []
  for (let i = 0; i < puntos.length - 1; i++) {
    for (let k = 0; k < partes; k++) {
      const t = k / partes
      fin.push([0, 1].map((e) => {
        const [a, b, c, d] = [p(i - 1)[e], p(i)[e], p(i + 1)[e], p(i + 2)[e]]
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
      }))
    }
  }
  return [...fin, puntos.at(-1)]
}
/** Esquina redonda del fondo: de (x, ALTO − r) a (x − r, ALTO). */
const esquina = (x, r) => Array.from({ length: 7 }, (_, i) => [x - r + r * Math.cos((i * Math.PI) / 12), ALTO - r + r * Math.sin((i * Math.PI) / 12)])

/** Cada forma: puntos para abrirla, radio de sus pelotitas (50 le llegan al cuello) y su lado derecho. */
export const FORMAS = [
  { id: 'jarron', nombre: 'Jarrón', puntos: 0, radio: 6.85, lado: curva([[26, 0], [26, 12], [33, 25], [44, 40], [49, 57], [47, 78], [41.5, 100], [37, 116], [34.5, 124.5], [31, 129], [25, ALTO]]) },
  { id: 'frasco', nombre: 'Frasco', puntos: 10, radio: 7.15, lado: [...curva([[35, 0], [35, 9], [39, 15], [44, 21], [45, 30], [45, 116]]), ...esquina(45, 14)] },
  { id: 'pecera', nombre: 'Pecera', puntos: 25, radio: 6.45, lado: [...curva([[35, 18], [32, 23], [32.5, 29], [38, 39], [45.5, 54]]), ...Array.from({ length: 17 }, (_, i) => -0.33 + i * 0.1).filter((a) => a < 1.13).map((a) => [50 * Math.cos(a), 78 + 57 * Math.sin(a)]), [22, ALTO]] },
  { id: 'matraz', nombre: 'Matraz', puntos: 50, radio: 6.1, lado: [...curva([[20, 0], [18, 5], [18, 30], [22, 42], [34, 74], [48, 112]]), ...curva([[48, 112], [49, 121], [45, 128], [37, ALTO]])] },
  { id: 'anfora', nombre: 'Ánfora', puntos: 100, radio: 6.3, lado: curva([[27, 0], [20, 8], [18, 17], [28, 29], [45, 43], [49, 58], [43, 80], [31, 102], [23, 118], [25, 126], [23, ALTO]]) },
]

/** Los vidrios. El primero sigue al tema; los demás son adorno, no dicen área ni estado. */
export const VIDRIOS = [
  { id: 'claro', nombre: 'Claro', puntos: 0, color: 'var(--color-zinc-400)' },
  { id: 'mar', nombre: 'Mar', puntos: 5, color: '#3fa79d' },
  { id: 'rosa', nombre: 'Rosa', puntos: 15, color: '#df7b9c' },
  { id: 'ambar', nombre: 'Ámbar', puntos: 35, color: '#cf9440' },
  { id: 'noche', nombre: 'Noche', puntos: 75, color: '#6b6fc4' },
]
export const formaDe = (id) => FORMAS.find((f) => f.id === id) ?? FORMAS[0]
export const vidrioDe = (id) => VIDRIOS.find((v) => v.id === id) ?? VIDRIOS[0]
/** Todo lo que se abre con puntos, en orden. */
export const PREMIOS = [...FORMAS, ...VIDRIOS].filter((p) => p.puntos).sort((a, b) => a.puntos - b.puntos)

/** Medio ancho de una forma a cierta altura. */
function anchoEn(forma, y) {
  const l = forma.lado
  const i = Math.max(1, l.findIndex((p) => p[1] >= y))
  const [[ax, ay], [bx, by]] = [l[i - 1], l[i]]
  return ax + (bx - ax) * Math.max(0, Math.min(1, (y - ay) / (by - ay || 1)))
}
/** ¿El punto cae en el vidrio (o por fuera)? Por ahí se agarra toda la jarra. */
export const enElBorde = (forma, x, y) => y < forma.lado[0][1] + 3 || y > ALTO - 2.5 || Math.abs(x) > anchoEn(forma, y) - 3.5
/** Las pelotitas de una forma, cada una en su lugar parecido de otra: [[id, [x, y]]]. La física las termina de acomodar. */
export function mudar(sitios, de, a) {
  const [b0, b1] = [de.lado[0][1], a.lado[0][1]]
  return sitios.map(([id, [x, y]]) => {
    const r = a.radio
    const v = Math.min(ALTO - r, b1 + r + ((y - b0) / (ALTO - b0)) * (ALTO - b1 - r))
    return [id, [(x / anchoEn(de, y)) * Math.max(1, anchoEn(a, v) - r * 0.5), v]]
  })
}

// ——— La física ———
const azar = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return x - Math.floor(x)
}
/** Qué tan lejos se busca a las vecinas: lo que se pueden acercar en medio paso. */
const CERCA = 2
/** No todas son iguales: así no se acomodan como panal. */
const radioDe = (forma, id, chica) => forma.radio * (chica ? 0.5 : 1) * (0.93 + 0.14 * ((id * 0.618034) % 1))

/** Qué tan lejos del vidrio está cada punto de adentro (en cuartos; por forma): a la que está lejos ni hay que medirla. */
const LEJOS = new Map()
function lejosDe(forma, lado) {
  if (!LEJOS.has(forma.id)) {
    const t = new Uint8Array(64 * (ALTO + 2))
    for (let y = 0; y <= ALTO; y++) {
      for (let x = 0; x < 64; x++) {
        let d = Infinity
        for (let i = 0; i < lado.length - 1; i++) {
          const [ax, ay] = lado[i]
          const [ex, ey] = [lado[i + 1][0] - ax, lado[i + 1][1] - ay]
          const k = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)))
          d = Math.min(d, Math.hypot(x - ax - ex * k, y - ay - ey * k))
        }
        const m = lado.findIndex((p) => p[1] >= y)
        t[y * 64 + x] = x < lado[m][0] ? Math.min(255, d * 4) : 0
      }
    }
    LEJOS.set(forma.id, t)
  }
  return LEJOS.get(forma.id)
}

/**
 * Un mundo de pelotitas dentro de una forma.
 *  - poner(id, sitio?, chica?): con sitio, ya está ahí; sin él, espera su turno y cae por la boca; chica = un loop
 *  - medir(id, chica): la cambia de tamaño donde está
 *  - jalar(x, y, id): el dedo; con id lleva esa pelotita, sin él empuja a las que toque · soltar()
 *  - mover(vx, vy): la jarra entera va a esa velocidad (por cuadro); a las pelotitas les llega el jalón
 *  - paso(alChocar?): un cuadro de 1/60 s; devuelve si algo se sigue moviendo
 */
export function crearMundo(idForma) {
  const forma = formaDe(idForma)
  const boca = forma.lado[0][1]
  const ancho = forma.lado[0][0]
  const lado = [[ancho, boca - 60], ...forma.lado, [0, ALTO]]
  const lejos = lejosDe(forma, lado)
  let bolas = []
  let cola = []
  let dedo = null
  let quietas = 0
  let calma = 0 // cuadros sin dedo ni pelotitas nuevas
  let choca = null
  let va = [0, 0]
  let jalon = null

  const nueva = (id, x, y, dentro, chica = false) => ({ id, x, y, ox: x, oy: y, vx: 0, vy: 0, r: radioDe(forma, id, chica), chica, dentro })

  /** Mete la pelotita si toca el vidrio: el tramo más cercano y su normal hacia adentro. */
  function pared(b) {
    const s = b.x < 0 ? -1 : 1
    const x = b.x * s
    if (x < 63 && b.y > 0 && b.y < ALTO && b.y > boca + b.r && lejos[Math.round(b.y) * 64 + Math.round(x)] > (b.r + 2) * 4) return
    let mejor = Infinity
    let nx = 0
    let ny = 0
    for (let i = 0; i < lado.length - 1; i++) {
      const [ax, ay] = lado[i]
      const ex = lado[i + 1][0] - ax
      const ey = lado[i + 1][1] - ay
      const t = Math.max(0, Math.min(1, ((x - ax) * ex + (b.y - ay) * ey) / (ex * ex + ey * ey || 1)))
      const dx = x - ax - ex * t
      const dy = b.y - ay - ey * t
      const d2 = dx * dx + dy * dy
      if (d2 >= mejor) continue
      mejor = d2
      const largo = Math.hypot(ex, ey) || 1
      const adentro = -dx * ey + dy * ex >= 0
      const d = Math.sqrt(d2)
      if (d > 1e-3) {
        nx = ((adentro ? 1 : -1) * dx) / d
        ny = ((adentro ? 1 : -1) * dy) / d
      } else {
        nx = -ey / largo
        ny = ex / largo
      }
      b.hondo = b.r - (adentro ? d : -d)
    }
    if (b.hondo > 0) {
      b.x = s * (x + nx * b.hondo)
      b.y += ny * b.hondo
    }
    if (b.dentro && b.y < boca + b.r) b.y = boca + b.r
  }

  function medio() {
    const todas = dedo && !dedo.bola ? [...bolas, dedo.punta] : bolas
    const llevada = dedo?.bola ?? dedo?.punta
    const [jx, jy] = jalon ?? [0, 0]
    jalon = null
    for (const b of todas) {
      b.vx -= jx
      b.vy -= jy
      b.ox = b.x
      b.oy = b.y
      if (b === llevada) {
        b.vx = (dedo.x - b.x) * 0.35
        b.vy = (dedo.y - b.y) * 0.35
      } else b.vy += 0.045
      const v = Math.hypot(b.vx, b.vy)
      const tope = b.r * 0.45
      if (v > tope) {
        b.vx *= tope / v
        b.vy *= tope / v
      }
      b.ax = b.vx
      b.ay = b.vy
      b.x += b.vx
      b.y += b.vy
      if (!b.dentro && b.y > boca + b.r) b.dentro = true
    }
    // Las parejas que se podrían tocar se buscan una vez, de arriba abajo: con 200 loops, medirlas todas pesaría.
    const fila = [...todas].sort((a, b) => a.y - b.y)
    const pares = []
    for (let i = 0; i < fila.length; i++) {
      const a = fila[i]
      for (let j = i + 1; j < fila.length; j++) {
        const b = fila[j]
        if (b.y - a.y > a.r + forma.radio * 1.07 + CERCA) break
        const r = a.r + b.r + CERCA
        const dx = b.x - a.x
        if (b.y - a.y < r && dx < r && dx > -r) pares.push([a, b])
      }
    }
    const toques = []
    for (let k = 0; k < 6; k++) {
      for (const [a, b] of pares) {
        const dx = b.x - a.x
        const dy = b.y - a.y
        const r = a.r + b.r
        if (dx > r || dx < -r || dy > r || dy < -r) continue
        const d = Math.hypot(dx, dy) || 0.01
        if (d >= r) continue
        const [u, w] = [dx / d, dy / d]
        if (!k) toques.push([a, b, u, w])
        // La que lleva el dedo pesa más: abre camino, pero nunca aplasta.
        // Entre una chica y una grande, cede más la chica.
        const pa = (a === llevada ? 0.25 : 1) * (a.chica ? 2 : 1)
        const pb = (b === llevada ? 0.25 : 1) * (b.chica ? 2 : 1)
        const m = (r - d) / (pa + pb)
        a.x -= u * m * pa
        a.y -= w * m * pa
        b.x += u * m * pb
        b.y += w * m * pb
      }
      todas.forEach(pared)
    }
    let mas = 0
    const freno = calma > 80 ? 0.85 : 0.994
    for (const b of todas) {
      b.vx = (b.x - b.ox) * freno
      b.vy = (b.y - b.oy) * freno
      const v = Math.hypot(b.vx, b.vy)
      // Casi quieta = quieta: el montón no tiembla.
      if (v < 0.05) {
        b.vx *= 0.8
        b.vy *= 0.8
      }
      mas = Math.max(mas, v)
    }
    for (const [a, b, u, w] of toques) {
      const golpe = (a.ax - b.ax) * u + (a.ay - b.ay) * w
      if (golpe < 0.35) continue
      const rebote = golpe * 0.22
      a.vx -= u * rebote
      a.vy -= w * rebote
      b.vx += u * rebote
      b.vy += w * rebote
      choca?.(Math.min(1, golpe / 2.5))
    }
    return mas
  }

  return {
    forma,
    get bolas() {
      return bolas
    },
    get cayendo() {
      return cola.length > 0
    },
    poner(id, sitio, chica = false) {
      if (sitio) bolas.push(nueva(id, sitio[0], sitio[1], true, chica))
      else cola.push({ id, chica })
      quietas = calma = 0
    },
    medir(id, chica) {
      const b = bolas.find((x) => x.id === id)
      Object.assign(b, { chica, r: radioDe(forma, id, chica) })
      quietas = calma = 0
    },
    quitar(id) {
      bolas = bolas.filter((b) => b.id !== id)
      cola = cola.filter((x) => x.id !== id)
      if (dedo?.bola?.id === id) dedo = null
      quietas = calma = 0
    },
    /** Deja de esperar a las que aún no caen. */
    olvidar() {
      cola = []
    },
    jalar(x, y, id = null) {
      if (!dedo) {
        const bola = bolas.find((b) => b.id === id) ?? null
        dedo = { bola, punta: bola ? null : { ...nueva(0, x, y, true), r: 4 } }
      }
      dedo.x = x
      dedo.y = y
      quietas = calma = 0
    },
    mover(vx, vy) {
      if (vx === va[0] && vy === va[1]) return
      jalon = [(vx - va[0]) / 3, (vy - va[1]) / 3]
      va = [vx, vy]
      quietas = calma = 0
    },
    soltar() {
      dedo = null
      quietas = calma = 0
    },
    cerca(x, y) {
      let mejor = null
      let d = Infinity
      for (const b of bolas) {
        const e = Math.hypot(b.x - x, b.y - y) - b.r
        if (e < 2.5 && e < d) [mejor, d] = [b.id, e]
      }
      return mejor
    },
    paso(alChocar, medios = 3) {
      choca = alChocar
      if (cola.length) {
        const { id, chica } = cola[0]
        const r = radioDe(forma, id, chica)
        const x = (azar(id) * 2 - 1) * (ancho - r) * 0.7
        const y = boca - r - 1
        if (bolas.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + r)) {
          cola.shift()
          bolas.push(nueva(id, x, y, false, chica))
        }
      }
      let mas = 0
      for (let i = 0; i < medios; i++) mas = Math.max(mas, medio())
      calma = cola.length || dedo ? 0 : calma + 1
      quietas = mas < 0.06 && calma ? quietas + 1 : 0
      // Un montón apretado puede temblar sin fin: al segundo se frena y a los 3 se para.
      return quietas < 20 && calma < 180
    },
    sitios: () => bolas.filter((b) => b.dentro).map((b) => [b.id, [+b.x.toFixed(2), +b.y.toFixed(2)]]),
  }
}

/** Dónde queda cada pelotita, sin animar: las que ya tienen sitio, ahí; las demás caen sobre ellas. Siempre igual. `chicas`: Set de ids. */
export function acomodar(ids, sitios, idForma, chicas = new Set()) {
  const faltan = ids.filter((id) => !sitios[id])
  if (!faltan.length) return Object.fromEntries(ids.map((id) => [id, sitios[id]]))
  const m = crearMundo(idForma)
  ids.forEach((id) => sitios[id] && m.poner(id, sitios[id], chicas.has(id)))
  faltan.forEach((id) => m.poner(id, null, chicas.has(id)))
  for (let i = 0; i < 900 + faltan.length * 10 && m.paso(null, 2); i++);
  return Object.fromEntries(m.sitios())
}
