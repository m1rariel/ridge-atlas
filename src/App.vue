<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import Panorama from './Panorama.vue'
import Terrain from './Terrain.vue'
import Icon from './Icon.vue'
import { photo, trails, number, demo, downloadSheet } from './trails'

const index = ref(0),
  sheet = ref(0),
  progress = ref(0)
const active = computed(() => trails[index.value])
const chosen = computed(() => trails[sheet.value])
const dialog = ref<HTMLDialogElement>(),
  menu = ref<HTMLDialogElement>()
const chapters = ref<HTMLElement[]>([])
const notes = [
  [
    'Tree line',
    'Why do the trees stop?',
    'Near the top of the forest, larches grow low and crooked. Cold shortens the growing season and wind strips away the snow that shelters new shoots. The last trees often survive in the lee of a rock.',
  ],
  [
    'Stone',
    'Where does scree come from?',
    'Water works into fine cracks in exposed rock. Repeated freezing and thawing widens the cracks until fragments break free. Over years they collect in the pale fans below the cliffs.',
  ],
  [
    'Cloud',
    'What makes a sea of cloud?',
    'On still nights, cold air drains down the slopes and pools in the valley. Moisture condenses beneath a warmer layer of air, leaving the high ridges clear above a level blanket of cloud.',
  ],
]
function openSheet(i: number) {
  sheet.value = i
  menu.value?.close()
  dialog.value?.showModal()
  dialog.value?.scrollTo(0, 0)
}
function select(i: number) {
  index.value = (i + trails.length) % trails.length
}
function locate() {
  const els = chapters.value
  if (!els.length) return
  const focus = innerHeight * (innerWidth <= 800 ? 0.7 : 0.5)
  const points = els.map((el) => el.getBoundingClientRect().top + el.offsetHeight * 0.5)
  let n = 0
  for (let i = 1; i < points.length; i++) {
    const fraction = (focus - points[i - 1]) / (points[i] - points[i - 1])
    n += Math.max(0, Math.min(1, (fraction - 0.23) / 0.54))
  }
  progress.value = n
}
onMounted(() => {
  locate()
  window.addEventListener('resize', locate)
  window.addEventListener('scroll', locate)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', locate)
  window.removeEventListener('scroll', locate)
})
</script>
<template>
  <a class="skip" href="#guide">Skip to trail guide</a>
  <main>
    <section
      id="top"
      class="hero"
      aria-label="Featured trails"
      @keydown.left="select(index - 1)"
      @keydown.right="select(index + 1)"
    >
      <Transition name="fade"><Panorama :key="index" :index="index" /></Transition>
      <svg class="contours" viewBox="0 0 550 720" aria-hidden="true">
        <path
          v-for="i in 28"
          :key="i"
          :transform="'translate(' + i * 10 + ' ' + -i * 5 + ')'"
          d="M-61 -115 Q-42 28 99 75 T222 222 C196 371 408 277 373 421 S224 585 431 637 T640 870"
        />
      </svg>
      <header>
        <a class="brand" href="#top">
          <svg viewBox="0 0 56 38" fill="currentColor" aria-hidden="true">
            <path d="M0 38 22 0l6 10-16 28zm17 0 19-33 20 33H44l-8-14-8 14z" />
          </svg>
          Ridge Atlas
        </a>
        <nav aria-label="Main">
          <a href="#guide">Trail guide</a><a href="#compare">Compare</a><a href="#notes">Field notes</a>
        </nav>
        <button class="outline" @click="openSheet(index)"><Icon name="map" /> Trail sheets</button>
        <button class="hamburger circle" aria-label="Open navigation" @click="menu?.showModal()">
          <Icon name="menu" />
        </button>
      </header>
      <div class="cover">
        <div class="mono eyebrow"><i></i> Alpine trail guide</div>
        <div aria-live="polite" aria-atomic="true" :key="index" class="reveal">
          <h1>{{ active.name.split(' ')[0] }}<br />{{ active.name.split(' ')[1] }}</h1>
          <div class="summary">
            <span><Icon name="path" />{{ active.km }} km</span>
            <span><Icon name="peak" />{{ number(active.gain) }} m</span>
            <span
              ><Icon name="time" /><span class="full-time">{{ active.time }} min</span
              ><span class="brief-time">{{ active.time.replace(' h ', 'h ') }}m</span></span
            >
          </div>
        </div>
        <a class="cta" :href="'#route-' + index"
          >Explore trail <Icon name="arrow" class="downright"
        /></a>
      </div>
      <div class="hero-base">
        <div class="pager">
          <button class="circle" aria-label="Previous trail" @click="select(index - 1)">
            <Icon name="arrow" class="back" />
          </button>
          <button class="circle" aria-label="Next trail" @click="select(index + 1)">
            <Icon name="arrow" />
          </button>
          <span class="mono">0{{ index + 1 }}</span>
          <div class="track"><b :style="{ transform: 'translateX(' + 100 * index + '%)' }"></b></div>
          <span class="mono">03</span>
        </div>
        <a href="#guide" class="scroll mono"><Icon name="arrow" />Scroll to explore</a>
        <svg class="compass" viewBox="-60 -60 120 120" aria-hidden="true">
          <circle r="43" fill="none" stroke="currentColor" stroke-opacity=".42" />
          <path
            v-for="i in 72"
            :key="i"
            :d="'M0 -43V' + (i % 6 ? -40 : -36)"
            stroke="currentColor"
            :transform="'rotate(' + i * 5 + ')'"
          />
          <text
            v-for="(l, i) in 'NESW'"
            :key="l"
            x="0"
            y="-49"
            :transform="'rotate(' + i * 90 + ')'"
            fill="currentColor"
            text-anchor="middle"
          >
            {{ l }}
          </text>
          <g transform="rotate(31)">
            <path fill="currentColor" d="M-6 0 0 32 6 0Z" />
            <path fill="var(--orange)" d="M-6 0 0 -32 6 0Z" />
          </g>
        </svg>
      </div>
    </section>

    <section id="guide" class="guide" aria-label="Trail guide">
      <Terrain :progress="progress" />
      <div>
        <article v-for="(t, i) in trails" :id="'route-' + i" :key="t.name" ref="chapters">
          <div class="mono eyebrow"><i></i> Trail 0{{ i + 1 }} / {{ t.region }}</div>
          <h2>{{ t.name }}</h2>
          <p>{{ t.intro }}</p>
          <dl>
            <div>
              <dt>Distance</dt>
              <dd>{{ t.km }} km</dd>
            </div>
            <div>
              <dt>Ascent</dt>
              <dd>{{ number(t.gain) }} m</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{{ t.time }} min</dd>
            </div>
            <div>
              <dt>Difficulty</dt>
              <dd>{{ t.grade }}</dd>
            </div>
          </dl>
          <button class="cta" @click="openSheet(i)">View trail sheet <Icon name="arrow" /></button>
        </article>
      </div>
    </section>

    <section id="compare" class="block">
      <div class="mono eyebrow"><i></i> Route comparison</div>
      <h2>Pick your line</h2>
      <table>
        <thead>
          <tr>
            <td></td>
            <th v-for="(t, i) in trails" :key="t.name" scope="col">
              <img :src="photo(i)" alt="" loading="lazy" />{{ t.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, label) in {
              Distance: trails.map((t) => t.km + ' km'),
              Ascent: trails.map((t) => number(t.gain) + ' m'),
              Summit: trails.map((t) => number(t.summit) + ' m'),
              Duration: trails.map((t) => t.time + ' min'),
              Difficulty: trails.map((t) => t.grade),
              Season: trails.map((t) => t.season),
            }"
            :key="label"
          >
            <th scope="row">{{ label }}</th>
            <td v-for="(cell, i) in row" :key="i">{{ cell }}</td>
          </tr>
          <tr>
            <th scope="row">Trail sheet</th>
            <td v-for="(t, i) in trails" :key="t.name">
              <button class="circle" :aria-label="'View ' + t.name + ' sheet'" @click="openSheet(i)">
                <Icon name="arrow" class="upRight" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="disclaimer">{{ demo }}</p>
    </section>
    <section id="notes" class="block">
      <img
        src="/1519904981063-b0cf448d479e.webp"
        alt="A hiker looking over a cloud-filled valley"
        loading="lazy"
      />
      <div>
        <div class="mono eyebrow"><i></i> Field notes</div>
        <h2>Read the land</h2>
        <details v-for="([topic, title, body], i) in notes" :key="topic" :open="i === 0">
          <summary>
            <span class="mono">0{{ i + 1 }} / {{ topic }}</span
            >{{ title }}<Icon name="plus" />
          </summary>
          <p>{{ body }}</p>
        </details>
      </div>
    </section>
    <footer class="block">
      <div class="mono eyebrow"><i></i> End of the trail</div>
      <h2>Ridge Atlas</h2>
      <div class="end">
        <p>Independent alpine guide · Concept edition<br />{{ demo }}</p>
        <a href="#top">Back to top <Icon name="arrow" /></a>
      </div>
    </footer>
  </main>
  <dialog ref="dialog" aria-labelledby="sheet-title" @click.self="dialog?.close()">
    <div class="inside">
      <div class="sticky-close">
        <button class="circle close" aria-label="Close trail sheet" @click="dialog?.close()">
          <Icon name="plus" />
        </button>
        <div class="mono eyebrow"><i></i> Trail sheets</div>
      </div>
      <div class="choices">
        <button v-for="(t, i) in trails" :key="t.name" :aria-pressed="sheet === i" @click="sheet = i">
          {{ t.name }}
        </button>
      </div>
      <h2 id="sheet-title">{{ chosen.name }}</h2>
      <strong>{{ chosen.terrain }} · {{ chosen.season }}</strong>
      <p>
        {{ chosen.km }} km · {{ number(chosen.gain) }} m ascent · {{ chosen.time }} min ·
        {{ chosen.grade }}
      </p>
      <div v-for="[km, point, body] in chosen.stages" :key="point" class="stage">
        <span class="mono">{{ km }} km</span>
        <div>
          <strong>{{ point }}</strong>
          <p>{{ body }}</p>
        </div>
      </div>
      <p class="disclaimer">{{ demo }}</p>
      <button class="cta" @click="downloadSheet(chosen)">
        Download sheet (.txt) <Icon name="download" />
      </button>
    </div>
  </dialog>
  <dialog ref="menu" aria-label="Navigation" @click.self="menu?.close()">
    <div class="inside">
      <button class="circle close" aria-label="Close navigation" @click="menu?.close()">
        <Icon name="plus" />
      </button>
      <nav aria-label="Mobile">
        <a href="#guide" @click="menu?.close()">Trail guide</a>
        <a href="#compare" @click="menu?.close()">Compare</a>
        <a href="#notes" @click="menu?.close()">Field notes</a>
        <button @click="openSheet(index)">Trail sheets</button>
      </nav>
    </div>
  </dialog>
</template>
