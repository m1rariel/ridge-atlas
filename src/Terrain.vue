<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { trails } from './trails'
import Icon from './Icon.vue'
import type { relief } from './terrain'

const props = defineProps<{ progress: number }>()
const canvas = ref<HTMLCanvasElement>(),
  flat = ref<HTMLCanvasElement>()
const staticMap = ref(false)
let scene: ReturnType<typeof relief> | undefined
let angle = 0,
  tilt = 0,
  x = 0,
  y = 0,
  id = -1,
  last = -1
let fallback: typeof import('./terrain').fallback
const media = matchMedia('(prefers-reduced-motion: reduce)')
function update() {
  const n = Math.round(props.progress)
  if (staticMap.value && last !== n) {
    fallback(flat.value!, n)
    last = n
  }
  scene?.move(media.matches ? n : props.progress, angle, tilt)
}
function rotate(a: number, b: number) {
  angle += a
  tilt = Math.min(0.63, Math.max(-0.55, tilt + b))
  update()
}
function reset() {
  angle = tilt = 0
  update()
}
function grab(e: PointerEvent) {
  if (id !== -1) return
  canvas.value!.setPointerCapture(e.pointerId)
  id = e.pointerId
  x = e.clientX
  y = e.clientY
}
function drag(e: PointerEvent) {
  if (id !== e.pointerId) return
  rotate((e.clientX - x) * 0.009, (e.clientY - y) * 0.005)
  x = e.clientX
  y = e.clientY
}
watch(() => props.progress, update)
onMounted(async () => {
  const mod = await import('./terrain')
  if (!canvas.value) return
  fallback = mod.fallback
  const fail = () => {
    staticMap.value = true
    update()
  }
  try {
    if (!canvas.value.getContext('webgl2', { alpha: true, antialias: true })) return fail()
    scene = mod.relief(canvas.value, fail)
    update()
  } catch {
    fail()
  }
})
onBeforeUnmount(() => scene?.dispose())
</script>
<template>
  <div class="atlas">
    <div class="map-head mono">
      <Icon name="layers" /> {{ trails[Math.round(progress)].name }} /
      {{ staticMap ? 'Plan' : 'Relief' }}
    </div>
    <canvas
      v-show="!staticMap"
      ref="canvas"
      tabindex="0"
      role="group"
      aria-label="Interactive terrain. Use arrow keys to rotate and tilt, Home to reset."
      @pointerdown="grab"
      @pointermove="drag"
      @lostpointercapture="id = -1"
      @keydown.left.prevent="rotate(-0.2, 0)"
      @keydown.right.prevent="rotate(0.2, 0)"
      @keydown.up.prevent="rotate(0, 0.1)"
      @keydown.down.prevent="rotate(0, -0.1)"
      @keydown.home.prevent="reset"
    ></canvas>
    <canvas
      v-show="staticMap"
      ref="flat"
      role="img"
      aria-label="Illustrative topographic plan of the selected route"
      class="flat"
    ></canvas>
    <div v-if="!staticMap" class="map-tools">
      <span class="mono">Drag to rotate</span>
      <button class="circle" aria-label="Rotate left" @click="rotate(-0.32, 0)">
        <Icon class="back" name="arrow" />
      </button>
      <button class="circle" aria-label="Reset angle" @click="reset"><Icon name="reset" /></button>
      <button class="circle" aria-label="Rotate right" @click="rotate(0.32, 0)">
        <Icon name="arrow" />
      </button>
    </div>
  </div>
</template>
