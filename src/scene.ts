import * as T from 'three'

// Draw only in response to input, scrolling or interpolation.
export function surface(canvas: HTMLCanvasElement, draw: (dt: number) => boolean, fail: () => void) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50)
  camera.position.z = 5
  let frame = 0,
    last = 0,
    alive = true
  function invalidate() {
    if (!frame && alive) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frame = 0
    const keep = draw(Math.min(50, now - last))
    last = now
    renderer.render(scene, camera)
    if (keep) invalidate()
  }
  const size = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7, Math.sqrt(2800000 / (w * h))))
    renderer.setSize(w, h, false)
    camera.right = w / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    invalidate()
  })
  size.observe(canvas)
  canvas.addEventListener('webglcontextlost', fail)
  function dispose() {
    alive = false
    size.disconnect()
    cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost', fail)
    scene.traverse((object) => {
      if (object instanceof T.Mesh) {
        object.geometry.dispose()
        object.material.map?.dispose()
        object.material.dispose()
      }
    })
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { scene, camera, invalidate, dispose }
}

export const clamp = (n: number) => Math.max(0, Math.min(1, n))
export const motion = matchMedia('(prefers-reduced-motion: reduce)')

export function panorama(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement,
  index: number,
  fail: () => void,
) {
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    scroll = 0
  const app = surface(
    canvas,
    (dt) => {
      const ease = motion.matches ? 1 : 1 - Math.exp(-dt * 0.009)
      x += (tx - x) * ease
      y += (ty - y) * ease
      const aspect = app.camera.right
      const size = 2 + Math.abs(x) * 0.012 + Math.abs(y) * 0.016 + scroll * 0.12
      mesh.scale.set(aspect * size, size, 1)
      mesh.rotation.set(y * 0.105 + scroll * 0.22, x * 0.106, 0)
      return Math.abs(x - tx) + Math.abs(y - ty) > 0.001
    },
    fail,
  )
  // A depth field tied to the skyline and luminance detail of each photograph.
  const geo = new T.PlaneGeometry(1, 1, 300, 200)
  const sampler = document.createElement('canvas')
  sampler.width = 301
  sampler.height = 201
  const ctx = sampler.getContext('2d')!
  ctx.drawImage(source, 0, 0, 301, 201)
  const pixels = ctx.getImageData(0, 0, 301, 201).data
  const pos = geo.attributes.position
  const skyline = [
    [0.69, 0.69, 0.62, 0.57, 0.595, 0.65, 0.51, 0.58, 0.66, 0.68, 0.63, 0.72, 0.77],
    [0.65, 0.64, 0.7, 0.58, 0.69, 0.74, 0.64, 0.71, 0.65, 0.68, 0.73, 0.67, 0.62],
    [0.35, 0.33, 0.37, 0.3, 0.39, 0.4, 0.38, 0.43, 0.45, 0.46, 0.44, 0.43, 0.4],
  ][index]
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + 0.5) * 12,
      v = 0.5 - pos.getY(i)
    const j = Math.min(11, Math.floor(u))
    const edge = T.MathUtils.lerp(skyline[j], skyline[j + 1], u - j)
    const mountain = clamp((v - edge + 0.03) * 12)
    const depth = mountain * (0.16 + (pixels[i * 4 + 1] / 255) * 0.08) + Math.pow(v, 5) * 0.72
    pos.setZ(i, depth - 0.12)
  }
  const texture = new T.Texture(source)
  texture.colorSpace = T.SRGBColorSpace
  texture.needsUpdate = true
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ map: texture }))
  app.scene.add(mesh)
  return {
    update(a: number, b: number, c: number) {
      tx = motion.matches ? 0 : a
      ty = motion.matches ? 0 : b
      scroll = motion.matches ? 0 : c
      app.invalidate()
    },
    dispose: app.dispose,
  }
}
