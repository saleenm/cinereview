// The home page's 3D stage: the posters hang on a curved screen that wraps
// around the viewer, with dust drifting in the projector light.
// Plain three.js, loaded only after the page has painted (see FilmReel).
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, 
  FogExp2, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Raycaster,
  Scene, ShaderMaterial, SRGBColorSpace, Texture, TextureLoader, Vector2, WebGLRenderer,
} from 'three'

export interface StageFilm { poster: string }
export interface Stage { go(i: number): void; destroy(): void }

const VOID = 0x130d0e
const R = 7.2            // radius of the curved screen
const STEP = 0.34        // angle between two posters (radians)
const W = 2, H = 3       // poster size
const FLOOR = -H / 2 - 0.08

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/** Smaller TMDB size: a 3D card never needs more than 500px. */
/**
 * Smaller TMDB size: a 3D card never needs more than 500px. The query string
 * keeps the browser from reusing a copy it already saved for a plain <img>
 * without CORS headers, which WebGL would refuse.
 */
const small = (url: string) => url.replace(/\/t\/p\/[a-z0-9]+\//, '/t/p/w500/') + (url.includes('?') ? '&' : '?') + 'gl=1'

function dustTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 32, 32)
  return new CanvasTexture(c)
}

const reflectionMaterial = (map: Texture) => new ShaderMaterial({
  uniforms: { map: { value: map }, strength: { value: 0 } },
  transparent: true,
  depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  // Flipped poster that fades out toward the floor, like a polished stage
  fragmentShader: 'uniform sampler2D map; uniform float strength; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vec2(vUv.x, 1. - vUv.y)); float f = pow(vUv.y, 3.) * strength; gl_FragColor = vec4(c.rgb * .8, f); }',
})

export function mountStage(
  canvas: HTMLCanvasElement,
  films: StageFilm[],
  start: number,
  on: { change(i: number): void; open(i: number): void; ready(): void; fail(): void },
): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.setClearColor(VOID, 0)

  const scene = new Scene()
  scene.fog = new FogExp2(VOID, 0.055)
  const camera = new PerspectiveCamera(40, 1, 0.1, 60)
  camera.position.set(0, 0.55, 5.2)

  const rig = new Group()           // turns to bring a poster to the front
  scene.add(rig)

  const loader = new TextureLoader()
  loader.setCrossOrigin('anonymous')
  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const plane = new PlaneGeometry(W, H)
  const frameGeo = new PlaneGeometry(W + 0.08, H + 0.08)
  const frameMat = new MeshBasicMaterial({ color: 0x2b2122 })
  let shown = false

  const cards = films.map((f, i) => {
    const holder = new Group()
    const mat = new MeshBasicMaterial({ color: 0x2b2122, transparent: true, opacity: 0 })
    const face = new Mesh(plane, mat)
    face.userData.i = i
    const back = new Mesh(frameGeo, frameMat)
    back.position.z = -0.01
    const refl = new Mesh(plane, reflectionMaterial(new Texture()))
    refl.position.y = FLOOR * 2
    holder.add(back, face, refl)
    rig.add(holder)
    loader.load(small(f.poster), (tex) => {
      tex.colorSpace = SRGBColorSpace
      tex.anisotropy = maxAniso
      mat.map = tex
      mat.color.set(0xffffff)
      mat.needsUpdate = true
      ;(refl.material as ShaderMaterial).uniforms.map.value = tex
      // Show the stage only once the poster in front has really loaded
      if (i === start) { shown = true; on.ready() }
    }, undefined, () => { if (i === start && !shown) { shown = true; on.fail() } })
    return { holder, face, mat, refl }
  })
  // If the front poster never arrives, keep the plain strip
  const giveUp = window.setTimeout(() => { if (!shown) { shown = true; on.fail() } }, 9000)

  // Dust caught in the beam
  const DUST = window.innerWidth < 700 ? 260 : 520
  const pos = new Float32Array(DUST * 3)
  const speed = new Float32Array(DUST)
  for (let i = 0; i < DUST; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 6
    pos[i * 3 + 1] = Math.random() * 4 - 1.6
    pos[i * 3 + 2] = -Math.random() * (R - 1) - 0.5
    speed[i] = 0.04 + Math.random() * 0.1
  }
  const dustGeo = new BufferGeometry()
  dustGeo.setAttribute('position', new BufferAttribute(pos, 3))
  const dustMat = new PointsMaterial({
    size: 0.035, map: dustTexture(), color: new Color(0xfff3d6), transparent: true, opacity: 0,
    blending: AdditiveBlending, depthWrite: false, sizeAttenuation: true,
  })
  const dust = new Points(dustGeo, dustMat)
  scene.add(dust)

  // State
  let current = start            // eased position along the strip
  let target = start
  let reported = start
  let drag: { x: number; from: number; moved: boolean } | null = null
  const mouse = new Vector2()
  const look = new Vector2()
  const t0 = performance.now()
  let running = true
  let visible = true
  let raf = 0

  const wrap = (i: number) => ((i % films.length) + films.length) % films.length

  function layout(now: number) {
    const intro = (now - t0) / 1000
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i]
      const d = i - current
      const a = d * STEP
      const near = Math.max(0, 1 - Math.abs(d))               // 1 for the poster in front
      const lift = easeOut(near)
      const r = R - lift * 1.35
      c.holder.position.set(Math.sin(a) * r, lift * 0.12, -Math.cos(a) * r)
      c.holder.rotation.y = -a
      const s = 1 + lift * 0.14
      c.holder.scale.setScalar(s)
      // Posters appear one after another from the middle outward, as the projector warms up
      const show = easeOut(clamp01((intro - 0.35 - Math.abs(i - start) * 0.09) / 0.7))
      c.mat.opacity = show
      // The front poster is fully lit; the others fall into the dark of the hall
      const dim = 0.3 + 0.7 * Math.max(near, 0.55 * (1 - Math.min(1, Math.abs(d) / 4)))
      if (c.mat.map) c.mat.color.setScalar(dim)
      ;(c.refl.material as ShaderMaterial).uniforms.strength.value = show * (0.12 + lift * 0.2)
      c.holder.visible = Math.abs(d) < 8
    }
    const on = easeOut(clamp01(intro / 1.6))
    dustMat.opacity = 0.75 * on
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (!running || !visible) return
    if (!drag) current += (target - current) * 0.09
    const i = wrap(Math.round(current))
    if (i !== reported && Math.abs(current - Math.round(current)) < 0.35) { reported = i; on.change(i) }
    look.lerp(mouse, 0.05)
    camera.rotation.set(-0.09 + look.y * 0.04, -look.x * 0.06, 0)
    const p = dustGeo.attributes.position.array as Float32Array
    for (let k = 0; k < DUST; k++) {
      p[k * 3 + 1] += speed[k] * 0.01
      p[k * 3] += Math.sin(now / 1500 + k) * 0.0015
      if (p[k * 3 + 1] > 2.6) p[k * 3 + 1] = -1.6
    }
    dustGeo.attributes.position.needsUpdate = true
    layout(now)
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Narrow screens: step back so the front poster and its neighbours fit
    const narrow = w / h < 0.9
    camera.fov = narrow ? 56 : 44
    camera.position.z = narrow ? 2.6 : 5.2
    camera.updateProjectionMatrix()
  }

  const ray = new Raycaster()
  const hit = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera)
    const h = ray.intersectObjects(cards.map((c) => c.face))[0]
    return h ? (h.object.userData.i as number) : -1
  }

  const down = (e: PointerEvent) => { drag = { x: e.clientX, from: current, moved: false } }
  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, -(((e.clientY - b.top) / b.height) * 2 - 1))
    if (!drag) { canvas.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab'; return }
    const dx = e.clientX - drag.x
    if (Math.abs(dx) > 6) drag.moved = true
    if (drag.moved) { canvas.setPointerCapture(e.pointerId); current = Math.min(films.length - 0.6, Math.max(-0.4, drag.from - dx / (b.width * 0.16))) }
  }
  const up = (e: PointerEvent) => {
    if (!drag) return
    const wasDrag = drag.moved
    drag = null
    if (wasDrag) { target = Math.min(films.length - 1, Math.max(0, Math.round(current))); return }
    const i = hit(e)
    if (i < 0) return
    if (i === wrap(Math.round(target))) on.open(i)
    else target = i
  }
  const leave = () => { mouse.set(0, 0) }

  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('pointerleave', leave)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  io.observe(canvas)
  const vis = () => { running = document.visibilityState === 'visible' }
  document.addEventListener('visibilitychange', vis)
  resize()
  raf = requestAnimationFrame(frame)

  return {
    go(i) { target = Math.min(films.length - 1, Math.max(0, i)) },
    destroy() {
      cancelAnimationFrame(raf)
      clearTimeout(giveUp)
      ro.disconnect(); io.disconnect()
      document.removeEventListener('visibilitychange', vis)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('pointerleave', leave)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        for (const x of mats) { (x as MeshBasicMaterial).map?.dispose(); x.dispose() }
      })
      renderer.dispose()
    },
  }
}
