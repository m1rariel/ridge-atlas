export const trails = [
  {
    name: 'Aster Ridge',
    region: 'North Range',
    image: '1483728642387-6c3bdd6c93e5',
    km: 14.8,
    gain: 1240,
    time: '6 h 30',
    grade: 'Hard',
    summit: 3842,
    terrain: 'Granite & scree',
    season: 'Jul – Sep',
    intro:
      'A long, steady climb above the tree line. Past the old survey post, the ridge narrows to a spine of granite with a glacier on either side.',
    stages: [
      [
        '0.0',
        'Larch Hollow',
        'The trail leaves the last timber houses and winds through a stand of silver larch.',
      ],
      [
        '5.6',
        'Survey post',
        'A weathered brass plate marks the end of the trees. The ground turns to loose grey scree.',
      ],
      [
        '7.4',
        'Aster summit',
        'The two glaciers come into view together. The return follows the same ridge back to the hollow.',
      ],
    ],
  },
  {
    name: 'Moss Pass',
    region: 'Western Fells',
    image: '1469474968028-56623f02e42e',
    km: 8.2,
    gain: 460,
    time: '3 h 15',
    grade: 'Moderate',
    summit: 2150,
    terrain: 'Meadow & shale',
    season: 'Jun – Oct',
    intro:
      'A quiet loop between two summer pastures. Low outcrops break up the grass, and the old herd path dips in and out of the morning mist.',
    stages: [
      ['0.0', 'Stone bridge', 'A single arch spans the brook where the sheep track begins.'],
      [
        '3.1',
        'Moss saddle',
        'The two valleys meet at a soft fold in the hillside, dotted with dark shale fins.',
      ],
      [
        '6.5',
        'Mill meadow',
        'The remains of a water wheel stand among the buttercups on the way back to the bridge.',
      ],
    ],
  },
  {
    name: 'Vale Peak',
    region: 'East Divide',
    image: '1506905925346-21bda4d32df4',
    km: 19.6,
    gain: 1580,
    time: '8 h 45',
    grade: 'Expert',
    summit: 4126,
    terrain: 'Rock & snow',
    season: 'Aug – Sep',
    intro:
      'A high traverse over the eastern divide. Three broken towers guard the approach to a broad snowfield above a sea of cloud.',
    stages: [
      [
        '0.0',
        'Vale hut',
        'The refuge sits in the shadow of a glacial moraine, far above the valley floor.',
      ],
      [
        '7.8',
        'Three towers',
        'The path crosses a notch between the first two towers and disappears into snow.',
      ],
      [
        '11.2',
        'Vale summit',
        'A long eastern spur runs down from the summit to the trail’s end at Copper Lake.',
      ],
    ],
  },
]
export type Trail = (typeof trails)[number]
export const number = (value: number) => value.toLocaleString('en-US')
export const photo = (i: number) => './' + trails[i].image + '.webp'
export const demo = 'Fictional routes and illustrative terrain. Do not use for navigation.'

export function downloadSheet(t: Trail) {
  const lines = [
    'RIDGE ATLAS     /     ALPINE TRAIL GUIDE',
    demo,
    '',
    t.name.toUpperCase() + '   —   ' + t.region,
    t.intro,
    '',
    'Distance    ' + t.km + ' km',
    'Ascent      ' + number(t.gain) + ' m',
    'Summit      ' + number(t.summit) + ' m',
    'Duration    ' + t.time + ' min',
    'Grade       ' + t.grade,
    'Terrain     ' + t.terrain,
    'Season      ' + t.season,
    '',
    'WAYPOINTS',
    ...t.stages.map(([km, name, note]) => '\n' + km + ' km  /  ' + name + '\n' + note),
  ]
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
  link.download = 'ridge-atlas-' + t.name.toLowerCase().replace(' ', '-') + '.txt'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}
