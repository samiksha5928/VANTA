// IDs are persisted in the cart and library. Append new entries without reordering old ones.
export const items = [
  [
    'Vortex GT',
    'Supercar',
    1499,
    '#bafa32',
    'A low-slung electric concept with split LED headlights, forged wheels and an active rear wing.',
    'Aero test',
  ],
  [
    'Rift R9',
    'Motorcycle',
    999,
    '#ff5327',
    'A track bike built around an exposed electric drive, a short tail and a single racing seat.',
    'Spin wheels',
  ],
  [
    'Sentinel',
    'Character',
    1299,
    '#46ccff',
    'An original armoured guardian with layered shoulder plates, a luminous visor and twin energy blades.',
    'Power up',
  ],
  [
    'Astra X',
    'Spacecraft',
    1199,
    '#ae91ff',
    'An orbital interceptor with a faceted canopy, twin thrusters and folding delta wings.',
    'Deploy wings',
  ],
  [
    'Terra 4X',
    'Off-road truck',
    1599,
    '#ffa929',
    'An expedition truck with all-terrain wheels, a roof rack and a bank of long-range lights.',
    'Trail run',
  ],
  [
    'Halo S',
    'Headphones',
    649,
    '#ea77ff',
    'Studio headphones with a curved suspension band, deep ear cushions and folding metal yokes.',
    'Fold cups',
  ],
  [
    'Kite FPV',
    'Drone',
    879,
    '#32efbb',
    'A four-rotor aerial camera with a stabilised lens and high-visibility blade tips.',
    'Take off',
  ],
  [
    'Pixel One',
    'Camera',
    749,
    '#ffc342',
    'A compact mirrorless camera with a ribbed lens barrel, manual dials and a sliding focus ring.',
    'Focus pull',
  ],
  [
    'Apex F1',
    'Race car',
    1699,
    '#ff414a',
    'An open-wheel single-seater with layered aero wings, exposed suspension and a cockpit halo.',
    'Race mode',
  ],
  [
    'Orbit IX',
    'Satellite',
    949,
    '#ffb752',
    'A communications satellite with segmented solar arrays and a deep-space antenna.',
    'Track sun',
  ],
  [
    'Echo Mini',
    'Robot',
    799,
    '#52e4ff',
    'A small companion robot with a curved display, articulated arms and a signal antenna.',
    'Wave hello',
  ],
  [
    'Flux Pad',
    'Controller',
    599,
    '#9b81ff',
    'A dual-stick game controller with sculpted grips, analogue triggers and tactile face buttons.',
    'Input test',
  ],
]
export const groups = {
  Vehicles: [0, 1, 4, 8],
  Characters: [2, 10],
  Space: [3, 9],
  Tech: [5, 6, 7, 11],
}
// centre height, initial yaw, elevation, horizontal and vertical framing
export const views = [
  [1.01, -0.76, 0.262, 7.8, 4.04],
  [1.19, -0.59, 0.22, 5.71, 3.54],
  [2.321, -0.1, 0.068, 5.18, 5.7],
  [1.351, -0.735, 0.486, 8.83, 6.35],
  [1.52, -0.72, 0.32, 7.95, 4.97],
  [2.07, -0.72, 0.21, 5.7, 5.35],
  [1, -0.86, 0.45, 8.4, 5.22],
  [1.54, 0.54, 0.32, 6.45, 4.16],
  [0.89, -0.72, 0.35, 8.98, 4.78],
  [1.72, -0.43, 0.38, 9.2, 5.65],
  [1.88, -0.49, 0.21, 5.6, 4.95],
  [1.18, -0.31, 0.35, 6.4, 3.94],
]
export function searchModels(query, group, sort) {
  const ids = groups[group] ?? items.map((_, i) => i)
  const found = ids.filter((i) =>
    items[i]
      .slice(0, 2)
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  if (sort === 'low' || sort === 'high')
    found.sort(
      (a, b) => (items[a][2] - items[b][2]) * (sort === 'low' ? 1 : -1),
    )
  if (sort === 'name')
    found.sort((a, b) => items[a][0].localeCompare(items[b][0]))
  return found
}
