<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { photo, number, trails } from './trails'
import type { panorama } from './scene'

const props = defineProps<{ index: number }>()
const el = ref<HTMLElement>(),
  canvas = ref<HTMLCanvasElement>(),
  img = ref<HTMLImageElement>()
const settings = [
  { x: 0.533, y: 0.51, zoom: 1.64 },
  { x: 0.487, y: 0.631, zoom: 1.45 },
  { x: 0.764, y: 0.28, zoom: 1.28 },
][props.index]
const w = ref(0),
  h = ref(0)
const bounds = computed(() => {
  const narrow = w.value < 720
  const width = Math.max(
    w.value * settings.zoom,
    h.value * (narrow ? [1.71, 2.38, 2.25][props.index] : 1.64),
  )
  const height = width / 1.5
  const x = w.value * (narrow ? 0.725 : 0.69)
  const y = h.value * (narrow ? 0.445 : 0.3)
  const left = Math.min(-6, Math.max(w.value - width + 6, x - width * settings.x))
  const top = Math.min(-6, Math.max(h.value - height + 6, y - height * settings.y))
  return {
    width: width + 'px',
    height: height + 'px',
    left: left + 'px',
    top: top + 'px',
    '--px': left + width * settings.x + 'px',
    '--py': top + height * settings.y + 'px',
  }
})
const paths = [
  'M0 0 Q5 32 31 49 L25 64 52 76 47 89 Q53 98 84 100 T130 114 L117 121 139 130 121 140 Q141 148 114 154 L94 159 Q88 167 113 175 L72 185 Q33 192 53 204 L75 211 Q90 223 46 226 L13 244 Q-12 249 -2 266 L26 274 Q45 283 -14 298 L-28 311 5 318 Q32 332 9 340 L-58 356 Q-107 374 -49 391 Q-11 402 -64 417 L-132 453 Q-144 463 -134 474',
  'M0 0 Q24 15 78 20 T135 48 L128 55 149 67 Q162 78 125 80 L91 91 Q56 96 77 107 L105 123 Q107 128 80 134 L10 161 Q-17 184 10 197 L62 210 Q105 226 46 246 L-27 259 Q-58 266 -30 283 L29 304 Q79 315 46 329 L-113 411',
  'M0 0 5 37 19 45 23 66 59 78 52 86 78 100 74 113 Q89 124 120 127 L143 141 125 148 148 157 121 168 Q119 175 139 181 L90 197 Q59 207 94 225 L131 242 Q156 262 117 270 L49 283 Q26 290 61 303 L76 311 Q90 324 33 334 L-3 345 Q-35 354 5 376 L26 393 Q-17 398 -76 437',
]
const pins = [
  [
    [139, 130],
    [53, 204],
    [5, 318],
  ],
  [
    [125, 80],
    [10, 197],
    [-30, 283],
  ],
  [
    [120, 127],
    [94, 225],
    [33, 334],
  ],
]
let scene: ReturnType<typeof panorama> | undefined
let dead = false,
  x = 0,
  y = 0
function refresh() {
  if (h.value && scrollY < h.value) scene?.update(x, y, scrollY / h.value)
}
function move(e: PointerEvent) {
  x = (e.clientX / w.value - 0.5) * 2
  y = (e.clientY / h.value - 0.5) * 2
  refresh()
}
const resize = new ResizeObserver(() => {
  w.value = el.value!.clientWidth
  h.value = el.value!.clientHeight
})
onMounted(async () => {
  resize.observe(el.value!)
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerdown', move)
  window.addEventListener('scroll', refresh)
  try {
    const [{ panorama }] = await Promise.all([import('./scene'), img.value!.decode()])
    if (!dead && canvas.value!.getContext('webgl2', { alpha: true, antialias: true })) {
      scene = panorama(canvas.value!, img.value!, props.index, () => {
        if (canvas.value) canvas.value.hidden = true
      })
      refresh()
    }
  } catch {
    if (canvas.value) canvas.value.hidden = true
  }
})
onBeforeUnmount(() => {
  dead = true
  resize.disconnect()
  window.removeEventListener('pointermove', move)
  window.removeEventListener('pointerdown', move)
  window.removeEventListener('scroll', refresh)
  scene?.dispose()
})
</script>

<template>
  <div ref="el" class="panorama" aria-hidden="true">
    <div class="photo" :style="bounds" :class="'photo' + index">
      <img ref="img" :src="photo(index)" alt="" />
      <canvas ref="canvas"></canvas>
    </div>
    <div class="shade"></div>
    <div class="marker" :style="{ left: bounds['--px'], top: bounds['--py'] }">
      <svg class="line" viewBox="-250 0 500 500" overflow="visible">
        <path :d="paths[index]" pathLength="1" />
        <circle v-for="p of pins[index]" :key="p[1]" :cx="p[0]" :cy="p[1]" r="5" />
      </svg>
      <span class="summit mono">{{ number(trails[index].summit) }} M</span>
    </div>
  </div>
</template>
