import * as T from 'three'
import { clamp, motion, surface } from './scene'

const routes = [
  'M330 986 Q290 940 402 896 T422 804 L495 762 468 744 538 713 528 689 573 658 553 621 575 591 547 567 555 540 506 507 519 479 491 437 500 410',
  'M355 942 Q512 919 567 777 T718 607 Q799 543 691 481 L581 419 514 409 464 454 370 505 Q302 514 332 547 T315 601 Q233 649 276 712 T328 849 Z',
  'M82 755 Q153 690 225 692 T336 624 L358 551 412 495 416 456 458 446 463 419 500 410 547 382 569 406 611 397 654 423 662 487 Q733 503 761 554 L829 574 Q885 582 961 646',
]

function hash(x: number, y: number) {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return v - Math.floor(v)
}
function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const u = T.MathUtils.smootherstep(x - i, 0, 1),
    v = T.MathUtils.smootherstep(y - j, 0, 1)
  return T.MathUtils.lerp(
    T.MathUtils.lerp(hash(i, j), hash(i + 1, j), u),
    T.MathUtils.lerp(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  )
}
function elevation(x: number, y: number, id: number) {
  const u = x - 0.5,
    v = y - 0.41,
    r = Math.hypot(u, v)
  const theta = Math.atan2(u, v)
  const ridge = r * (1 + 0.25 * Math.cos(theta * 5 + id + r * 4) + 0.14 * Math.cos(theta * 9 - id * 3))
  let h = Math.pow(Math.max(0, 1 - ridge * 1.8), 2)
  if (id === 1)
    h = 0.87 * Math.exp(-Math.pow((r - 0.25) * 6, 2)) * (0.61 + 0.36 * Math.sin(theta * 3)) + 0.36 * h
  if (id === 2) h = h * 0.8 + 0.52 * Math.exp(-Math.pow((v - 0.05 * Math.cos(u * 14)) * 10, 2))
  let f = 4,
    amp = 0.36
  for (let k = 0; k < 6; k++) {
    h += amp * (0.58 - Math.abs(noise(x * f + id * 35, y * f) * 2 - 1))
    f *= 2.12
    amp *= 0.53
  }
  return 0.05 + Math.max(0.005, h) * 0.62
}
function drawPath(ctx: CanvasRenderingContext2D, id: number) {
  const path = new Path2D(routes[id])
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.strokeStyle = '#5d280f'
  ctx.lineWidth = 12
  ctx.stroke(path)
  ctx.strokeStyle = '#ff5413'
  ctx.lineWidth = 8
  ctx.stroke(path)
  ctx.beginPath()
  ctx.arc(500, 410, 14, 0, Math.PI * 2)
  ctx.fillStyle = '#ff5413'
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = 'white'
  ctx.stroke()
}
export function fallback(canvas: HTMLCanvasElement, id: number) {
  canvas.width = canvas.height = 1000
  const ctx = canvas.getContext('2d')!
  for (let x = 0; x < 1000; x += 4)
    for (let y = 0; y < 1000; y += 4) {
      const h = elevation(x / 1000, y / 1000, id)
      ctx.fillStyle = 'hsl(69 16% ' + (27 + Math.floor(h * 30) * 2.6) + '%)'
      ctx.fillRect(x, y, 4, 4)
    }
  drawPath(ctx, id)
}

export function relief(canvas: HTMLCanvasElement, fail: () => void) {
  let angle = 0,
    tilt = 0,
    index = 0,
    yaw = 0,
    pitch = 0,
    route = 0
  const app = surface(
    canvas,
    (dt) => {
      const k = motion.matches ? 1 : 1 - Math.exp(-dt * 0.012)
      yaw += (angle - yaw) * k
      pitch += (tilt - pitch) * k
      route += (index - route) * k
      const twist = motion.matches ? 0 : Math.sin(route * Math.PI) * 0.41
      land.rotation.set(0.9 + pitch, -0.32 + yaw + twist + route * 0.26, 0, 'XYZ')
      land.scale.setScalar(Math.min(app.camera.right * 0.66, 0.81) * (1 - Math.abs(twist) * 0.24))
      material.uniforms.route.value = route
      return Math.abs(yaw - angle) + Math.abs(pitch - tilt) + Math.abs(route - index) > 0.0005
    },
    fail,
  )
  const geo = new T.PlaneGeometry(2, 2, 240, 240)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  const heights = []
  for (let i = 0; i < pos.count; i++) {
    for (let id = 0; id < 3; id++)
      heights.push(elevation((pos.getX(i) + 1) / 2, (pos.getZ(i) + 1) / 2, id))
  }
  geo.setAttribute('heights', new T.Float32BufferAttribute(heights, 3))
  // Duplicate perimeter vertices at the base of the cutaway, then join each
  // edge to its corresponding top vertices. Both surfaces morph in lockstep.
  const rim = new T.BufferGeometry()
  const walls: number[] = [],
    rimHeights: number[] = [],
    indices: number[] = []
  for (let edge = 0; edge < 4; edge++) {
    for (let j = 0; j <= 240; j++) {
      const i = [j, 240 + j * 241, pos.count - 1 - j, (240 - j) * 241][edge]
      const k = walls.length / 3
      walls.push(pos.getX(i), 0, pos.getZ(i), pos.getX(i), 0, pos.getZ(i))
      rimHeights.push(...heights.slice(3 * i, 3 * i + 3), -0.095, -0.095, -0.095)
      if (j) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
  }
  rim.setAttribute('position', new T.Float32BufferAttribute(walls, 3))
  rim.setAttribute('heights', new T.Float32BufferAttribute(rimHeights, 3))
  rim.setIndex(indices)
  const maps = routes.map((_, i) => {
    const el = document.createElement('canvas')
    el.width = el.height = 1000
    drawPath(el.getContext('2d')!, i)
    return new T.CanvasTexture(el)
  })
  const material = new T.ShaderMaterial({
    uniforms: { route: { value: 0 }, paths: { value: maps } },
    side: T.DoubleSide,
    vertexShader: `
      attribute vec3 heights;
      uniform float route;
      varying vec2 coord;
      varying vec3 point;
      varying vec3 weights;
      void main() {
        weights = max(vec3(0.),1.-abs(vec3(0.,1.,2.)-route));
        point = position;
        point.y = dot(heights, weights);
        coord = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(point,1.);
      }`,
    fragmentShader: `
      uniform sampler2D paths[3];
      varying vec3 point;
      varying vec2 coord;
      varying vec3 weights;
      void main() {
        vec3 normal = normalize(cross(dFdx(point),dFdy(point)));
        float sun = max(0.,dot(normal, normalize(vec3(-.9,.76,-.2))));
        float h = point.y;
        vec3 moss = mix(vec3(.12,.19,.13),vec3(.65,.67,.42),smoothstep(.07,.42,h));
        vec3 rock = mix(moss,vec3(.96,.95,.83),smoothstep(.33,.61,h));
        vec3 color = rock*(.49+sun*.88) + vec3(.07,.068,.05);
        float line = abs(fract(h*33.-.5)-.5);
        color *= .69 + .31*smoothstep(0.,max(.055,fwidth(h*33.)),line);
        vec4 trail = weights.x*texture2D(paths[0],coord)+weights.y*texture2D(paths[1],coord)+weights.z*texture2D(paths[2],coord);
        gl_FragColor = vec4(mix(color,trail.rgb,trail.a),1.);
      }`,
  })
  const land = new T.Mesh(geo, material)
  const strata = new T.ShaderMaterial({
    uniforms: { route: material.uniforms.route },
    side: T.DoubleSide,
    vertexShader: material.vertexShader,
    fragmentShader: `
      varying vec3 point;
      void main(){
        vec3 color = mix(vec3(.13,.15,.10),vec3(.38,.36,.26),smoothstep(-.12,.23,point.y));
        color *= .87+.13*cos(point.y*190.);
        gl_FragColor = vec4(color,1.);
      }`,
  })
  land.add(new T.Mesh(rim, strata))
  land.position.y = -0.075
  app.scene.add(land)
  return {
    move(n: number, a: number, t: number) {
      index = clamp(n / 2) * 2
      angle = a
      tilt = t
      app.invalidate()
    },
    dispose() {
      maps.forEach((m) => m.dispose())
      app.dispose()
    },
  }
}
