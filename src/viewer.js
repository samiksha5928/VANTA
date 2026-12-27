import * as T from 'three'
import { build } from './models.js'
import { views } from './catalog.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import gsap from 'gsap'
function studio() {
  const faces = Array.from({ length: 6 }, (_, i) => {
    const c = document.createElement('canvas')
    c.height = c.width = 256
    const x = c.getContext('2d'),
      grad = x.createLinearGradient(0, 0, 0, 256)
    grad.addColorStop(0, '#8791a1')
    grad.addColorStop(0.51, '#252732')
    grad.addColorStop(0.52, '#08090a')
    grad.addColorStop(1, '#32343b')
    x.fillStyle = grad
    x.fillRect(0, 0, 256, 256)
    x.fillStyle = '#ffffff'
    if (i !== 3) {
      x.fillRect(0, 37, 256, 23)
      x.fillRect(5, 101, 177, 5)
      x.fillRect(202, 0, 27, 126)
    }
    return c
  })
  const cube = new T.CubeTexture(faces)
  cube.colorSpace = T.SRGBColorSpace
  cube.needsUpdate = true
  return cube
}
function release(model) {
  const materials = new Set()
  model.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
    if (o.material) materials.add(o.material)
  })
  materials.forEach((m) => m.dispose())
}
export async function download({ id, color }, name) {
  const { root, paint, energy } = build(id, null)
  paint.color.set(color)
  energy.color.set(color)
  try {
    const bytes = await new GLTFExporter().parseAsync(root, { binary: true })
    const a = document.createElement('a')
    a.download = name + '.glb'
    a.href = URL.createObjectURL(
      new Blob([bytes], { type: 'model/gltf-binary' }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  } finally {
    release(root)
  }
}
export function viewer(canvas, id, settings, still = false) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: still,
  })
  if (!gl) return null
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 100),
    env = studio()
  const { root, paint, energy, update } = build(id, env)
  const pivot = new T.Group()
  pivot.add(root)
  scene.add(pivot)
  const [centre, yaw, elevation, width, height] = views[id]
  root.position.y = -centre
  const add = (v, x, y, z, c = 0xffffff) => {
    const l = new T.DirectionalLight(c, v)
    l.position.set(x, y, z)
    scene.add(l)
  }
  scene.add(new T.HemisphereLight(0xf4f8ff, 0xb4b4c5, 1.18))
  add(2.15, -4, 7, 3)
  add(2.8, 2, 4, -5, 0xe5edff)
  add(0.56, -6, 1, -1)
  const intro = { mix: still || settings.current.reduced ? 1 : 0 }
  const reset = () => {
    state.turn = yaw
    state.elev = elevation
    state.zoom = 1
  }
  const state = {}
  reset()
  let raf,
    drag,
    prior = '',
    time = 0,
    prev = 0,
    visible = true
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(still ? 1 : Math.min(1.65, devicePixelRatio))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    prior = ''
  }
  resize()
  function frame(now) {
    if (!still) raf = requestAnimationFrame(frame)
    if (!visible || (document.hidden && !still)) return
    const dt = Math.min(0.06, (now - prev) / 1000)
    prev = now
    const { auto, color, active, zoom = 1 } = settings.current
    if (!drag && auto) state.turn += dt * 0.29
    if (active) time += dt
    else time = 0
    const key = [
      state.turn,
      state.elev,
      intro.mix,
      color,
      zoom,
      time,
      active,
    ].join(',')
    if (key === prior) return
    prior = key
    paint.color.set(color)
    energy.color.set(color)
    const theta =
        state.turn +
        (active ? 0.3 * Math.sin(time * 1.12) : 0) +
        (1 - intro.mix) * 1.06,
      phi = state.elev + 0.22 * (1 - intro.mix)

    const d =
      (Math.max(width / camera.aspect, height) *
        1.87 *
        (1.22 - intro.mix * 0.22)) /
      zoom
    camera.position.set(
      d * Math.cos(phi) * Math.sin(theta),
      d * Math.sin(phi),
      d * Math.cos(phi) * Math.cos(theta),
    )
    camera.lookAt(0, 0, 0)
    update(time, active ? 0.5 - 0.5 * Math.cos(time * 2.24) : 0)
    renderer.render(scene, camera)
  }
  frame(0)
  if (!still && !settings.current.reduced)
    gsap.to(intro, { mix: 1, duration: 1.48, ease: 'power3.out' })
  const ro = new ResizeObserver(resize),
    io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
  if (!still) {
    ro.observe(canvas)
    io.observe(canvas)
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
  }
  canvas.onpointermove = (e) => {
    if (!drag) return
    state.turn -= (e.clientX - drag[0]) * 0.009
    state.elev = T.MathUtils.clamp(
      state.elev + (e.clientY - drag[1]) * 0.008,
      -0.24,
      1.38,
    )
    drag = [e.clientX, e.clientY]
  }
  canvas.onlostpointercapture = () => (drag = null)
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    state.turn += 0.15 * ((e.key === 'ArrowLeft') - (e.key === 'ArrowRight'))
    state.elev = T.MathUtils.clamp(
      state.elev + 0.12 * ((e.key === 'ArrowUp') - (e.key === 'ArrowDown')),
      -0.24,
      1.38,
    )
  }
  return {
    reset,
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      gsap.killTweensOf(intro)
      release(root)
      env.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
