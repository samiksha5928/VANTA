// Shared primitives keep the showroom and exported meshes identical.
export function extraModel(id, kit) {
  const {
    root,
    paint,
    dark,
    tire,
    steel,
    black,
    glass,
    white,
    lamp,
    red,
    energy,
    group,
    box,
    ball,
    tube,
    ring,
    wheel,
    line,
  } = kit
  const sides = [-1, 1],
    pi = Math.PI
  function disc(m, x, y, z, r, d, p = root) {
    return tube(m, [x, y, z - d / 2], [x, y, z + d / 2], r, r, p, 48)
  }
  if (id === 4) {
    const truck = group(0, 0, 0)
    const part = (m, ...args) => box(m, ...args, truck)
    for (const s of sides) {
      for (const x of [-1.81, 1.81]) {
        wheel(x, 1.105 * s)
        part(dark, x, 1.48, 1.06 * s, 1.82, 0.18, 0.49, 0.075)
        for (const a of sides)
          part(
            dark,
            x + a * 0.85,
            1.17,
            1.05 * s,
            0.18,
            0.8,
            0.46,
            0.054,
          ).rotation.z = a * 0.36
      }
      part(steel, 0.02, 0.564, 1.11 * s, 1.7, 0.102, 0.28, 0.04)
      part(dark, 0.52, 2.715, 0.805 * s, 3.39, 0.1, 0.09, 0.03)
      for (const x of [-0.96, 0.09, 1.127, 2.27])
        part(paint, x, 2.1, s * 0.977, 0.112, 0.89, 0.103, 0.026)
      for (const x of [-0.09, 0.89])
        part(black, x, 1.55, 1.103 * s, 0.24, 0.063, 0.053, 0.022)
      part(dark, -0.983, 1.95, s * 1.156, 0.23, 0.19, 0.405, 0.052)
      part(red, 2.546, 1.523, s * 0.903, 0.103, 0.365, 0.202, 0.04)
      part(lamp, -2.738, 1.38, 0.792 * s, 0.05, 0.19, 0.365, 0.024)
    }
    part(dark, 0, 0.818, 0, 5.38, 0.566, 1.811, 0.142)
    part(paint, -0.09, 1.393, 0, 5.36, 0.744, 2.179, 0.128)
    part(glass, 0.645, 2.124, 0, 3.527, 0.862, 1.979, 0.142)
    part(paint, 0.62, 2.55, 0, 3.627, 0.15, 2.08, 0.061)
    part(dark, -2.778, 1.315, 0, 0.087, 0.52, 1.349, 0.035)
    for (let k = -3; k <= 3; k++)
      part(steel, -2.83, 1.32, k * 0.158, 0.05, 0.34, 0.046, 0.015)
    part(black, -2.77, 0.86, 0, 0.373, 0.26, 2.354, 0.068)
    part(steel, -2.881, 0.763, 0, 0.2, 0.416, 1.198, 0.05)
    for (let k = -2; k <= 2; k++) {
      part(dark, 0.67 * k + 0.54, 2.666, 0, 0.079, 0.062, 1.6, 0.021)
      part(black, -1.112, 2.733, k * 0.31, 0.169, 0.216, 0.293, 0.05)
      part(lamp, -1.2, 2.746, k * 0.31, 0.026, 0.147, 0.224, 0.01)
    }
    return (t, a) => {
      truck.rotation.x = 0.06 * a
      truck.position.y = 0.045 * Math.sin(t * 7)
    }
  }
  if (id === 5) {
    const cups = []
    const arch = (m, r, d, z) =>
      line(
        m,
        Array.from({ length: 23 }, (_, k) => [
          r * Math.cos((k * pi) / 22),
          2.128 + r * Math.sin((k * pi) / 22),
          z,
        ]),
        d,
      )
    arch(dark, 1.666, 0.198, 0)
    arch(paint, 1.82, 0.074, 0)
    arch(tire, 1.493, 0.133, 0)
    for (const s of sides) {
      const g = group(1.57 * s, 1.53, 0)
      cups.push(g)
      for (const z of [-0.424, 0.424])
        tube(steel, [s * 1.664, 2.269, 0], [s * 1.88, 1.35, z], 0.076)
      const pad = (m, x, a, b, c) => ball(m, x * s, -0.311, 0, a, b, c, g)
      pad(tire, -0.359, 0.323, 1.086, 0.87)
      pad(dark, 0, 0.431, 1.167, 0.935)
      pad(paint, 0.245, 0.274, 1.023, 0.846)
      pad(black, 0.433, 0.103, 0.719, 0.572)
      for (let k = -2; k <= 2; k++)
        box(
          steel,
          0.54 * s,
          -0.311,
          0.113 * k,
          0.029,
          0.675 - 0.095 * Math.abs(k),
          0.041,
          0.012,
          g,
        )
    }
    return (t, a) =>
      cups.forEach((g, i) => (g.rotation.z = (i ? -1 : 1) * (0.08 + a * 0.69)))
  }
  if (id === 6) {
    const rotors = [],
      deck = group(0, 1.08, 0)
    box(dark, 0, 0, 0, 2.226, 0.58, 1.367, 0.274, deck)
    box(paint, -0.09, 0.192, 0, 1.991, 0.339, 1.132, 0.16, deck)
    ball(black, -0.8, -0.333, 0, 0.507, 0.51, 0.47, deck)
    tube(steel, [-1.309, -0.393, 0], [-1.129, -0.393, 0], 0.354, 0.354, deck)
    tube(glass, [-1.39, -0.393, 0], [-1.304, -0.393, 0], 0.282, 0.282, deck)
    for (const s of sides)
      for (const a of sides) {
        const x = 1.704 * a,
          z = 1.698 * s
        tube(dark, [0.469 * a, 0, 0.273 * s], [x, 0.16, z], 0.213, 0.125, deck)
        tube(paint, [x, -0.124, z], [x, 0.358, z], 0.239, 0.22, deck)
        tube(black, [x, 0.344, z], [x, 0.491, z], 0.231, 0.187, deck)
        const g = group(x, 0.504, z, deck)
        rotors.push(g)
        g.rotation.y = a * s * 0.65
        for (const b of sides) {
          box(dark, b * 0.608, 0, 0, 1.201, 0.045, 0.177, 0.021, g)
          box(energy, b * 1.101, 0, 0, 0.129, 0.05, 0.181, 0.021, g)
        }
        ball(steel, 0, 0.05, 0, 0.144, 0.117, 0.144, g)
        tube(
          black,
          [a * 0.69, -0.14, s * 0.48],
          [a * 0.93, -0.91, s * 0.798],
          0.056,
          0.051,
          deck,
        )
        tube(
          dark,
          [-1, -0.911, 0.8 * s],
          [1, -0.911, 0.8 * s],
          0.073,
          0.073,
          deck,
        )
      }
    return (t, a) => {
      deck.position.y = 1.08 + 0.379 * a
      rotors.forEach(
        (g, i) => (g.rotation.y = (i % 3 ? 1 : -1) * (0.65 + 14 * t)),
      )
    }
  }
  if (id === 7) {
    box(dark, 0, 1.464, 0, 4.176, 2.357, 1.078, 0.21)
    box(paint, 0, 2.475, 0, 4.187, 0.398, 1.09, 0.124)
    box(tire, -1.668, 1.41, 0.404, 0.839, 2.181, 0.914, 0.238)
    box(steel, 0.248, 2.739, 0, 1.194, 0.624, 0.967, 0.163)
    box(black, 0.248, 2.819, 0.45, 0.911, 0.276, 0.119, 0.05)
    for (const x of [-1.535, 1.499])
      tube(dark, [x, 2.639, 0], [x, 2.881, 0], 0.358, 0.334)
    box(glass, 0.12, 1.513, -0.572, 2.841, 1.748, 0.09, 0.039)
    disc(paint, 0.23, 1.387, 0.65, 1.061, 0.298)
    const lens = group(0.23, 1.387, 0.82)
    disc(black, 0, 0, 0.354, 0.983, 0.98, lens)
    for (let i = 0; i < 13; i++)
      ring(i === 10 ? paint : dark, 0, 0, i * 0.067, 0.979, 0.034, lens)
    disc(glass, 0, 0, 0.85, 0.813, 0.033, lens)
    for (const r of [0.75, 0.602, 0.436])
      ring(dark, 0, 0, 0.891, r, 0.043, lens)
    ball(glass, 0, 0, 0.891, 0.42, 0.42, 0.141, lens)
    return (t, a) => (lens.position.z = 0.82 + a * 0.421)
  }
  if (id === 8) {
    box(dark, 0, 0.306, 0, 5.324, 0.149, 1.914, 0.062)
    ball(paint, 0.39, 0.712, 0, 2.528, 0.571, 1.071)
    tube(paint, [-3.214, 0.512, 0], [-0.494, 0.86, 0], 0.179, 0.508, root, 8)
    ball(black, -0.13, 1.104, 0, 0.813, 0.281, 0.51)
    ball(glass, -0.04, 1.248, 0, 0.379, 0.393, 0.376)
    tube(dark, [-0.859, 1.146, 0], [-0.88, 1.544, 0], 0.049)
    line(
      dark,
      [
        [0.41, 1.342, -0.473],
        [-0.86, 1.532, 0],
        [0.41, 1.342, 0.473],
      ],
      0.065,
    )
    for (const s of sides) {
      for (const x of [-2.04, 1.91]) {
        wheel(x, s * 1.319)
        for (const a of sides)
          tube(
            steel,
            [x + a * 0.611, 0.49, 0.18 * s],
            [x, 0.683, 1.303 * s],
            0.062,
          )
      }
      box(dark, -3.041, 0.357, s * 1.43, 0.678, 0.354, 0.103, 0.044)
      box(paint, 2.624, 1.318, s * 1.101, 0.755, 0.815, 0.106, 0.041)
      tube(black, [2.061, 0.557, s * 0.43], [2.61, 1.483, s * 0.574], 0.066)
    }
    box(dark, -3.046, 0.213, 0, 0.819, 0.112, 2.96, 0.043)
    box(paint, -2.912, 0.368, 0, 0.341, 0.084, 2.888, 0.03)
    const flap = box(paint, 2.61, 1.577, 0, 0.61, 0.109, 2.187, 0.05)
    return (t, a) => (flap.rotation.z = 0.18 + 0.477 * a)
  }
  if (id === 9) {
    box(paint, 0, 1.46, 0, 1.718, 1.992, 1.519, 0.123)
    box(steel, 0, 2.441, 0, 1.763, 0.236, 1.579, 0.074)
    const arrays = []
    for (const s of sides) {
      const g = group(0.846 * s, 1.479, 0)
      arrays.push(g)
      tube(steel, [0, 0, 0], [s * 0.521, 0, 0], 0.123, 0.123, g)
      box(steel, 1.805 * s, 0, 0, 2.879, 1.727, 0.067, 0, g)
      for (let x = 0; x < 6; x++)
        for (let y = -1; y <= 1; y++)
          box(
            glass,
            s * (0.623 + x * 0.472),
            y * 0.55,
            0,
            0.445,
            0.514,
            0.093,
            0.026,
            g,
          )
      tube(steel, [s * 0.657, 2.5, 0], [s * 0.657, 3.286, 0], 0.031)
      ball(red, s * 0.657, 3.294, 0, 0.072, 0.072, 0.072)
    }
    tube(white, [0, 1.393, 0.731], [0, 1.393, 1.187], 0.341, 0.899)
    disc(dark, 0, 1.393, 1.199, 0.798, 0.035)
    for (const s of sides)
      tube(white, [0.704 * s, 1.393, 1.186], [0, 1.393, 1.969], 0.032)
    ball(paint, 0, 1.393, 1.981, 0.153, 0.153, 0.153)
    return (t, a) =>
      arrays.forEach((g, i) => (g.rotation.x = (i ? 1 : -1) * a * 1.581))
  }
  if (id === 10) {
    const head = group(0, 2.682, 0)
    box(white, 0, 0, 0, 2.4, 1.591, 1.629, 0.536, head)
    box(black, 0, 0, 0.61, 2.014, 1.154, 0.533, 0.26, head)
    tube(steel, [0, 0.69, 0], [0, 1.112, 0], 0.042, 0.042, head)
    ball(paint, 0, 1.121, 0, 0.155, 0.155, 0.155, head)
    ball(paint, 0, 1.292, 0, 0.906, 0.911, 0.711)
    disc(black, 0, 1.358, 0.662, 0.251, 0.129)
    disc(lamp, 0, 1.358, 0.731, 0.125, 0.04)
    const arms = []
    for (const s of sides) {
      box(energy, s * 0.428, 0.05, 0.898, 0.23, 0.453, 0.051, 0.025, head)
      ball(paint, s * 1.155, 0, 0, 0.19, 0.429, 0.415, head)
      const arm = group(s * 0.829, 1.635, 0)
      arms.push(arm)
      ball(dark, 0, 0, 0, 0.236, 0.236, 0.236, arm)
      ball(white, s * 0.094, -0.444, 0, 0.279, 0.494, 0.312, arm)
      ball(dark, s * 0.131, -0.879, 0, 0.238, 0.238, 0.238, arm)
      ball(tire, s * 0.484, 0.327, 0, 0.481, 0.337, 0.529)
    }
    return (t, a) => {
      arms[1].rotation.z = 0.32 + 2.143 * a
      arms[0].rotation.z = -0.335
      head.rotation.z = 0.17 * a
    }
  }
  if (id === 11) {
    box(dark, 0, 1.488, 0, 3.93, 1.646, 0.856, 0.41)
    box(black, 0, 1.901, 0.439, 1.286, 0.658, 0.074, 0.036)
    const sticks = []
    for (const s of sides) {
      const grip = group(s * 1.596, 1.108, 0)
      grip.rotation.z = s * 0.273
      box(paint, 0, 0, 0, 1.2, 2.658, 1.076, 0.49, grip)
      box(black, 0, 1.289, 0, 0.72, 0.29, 0.884, 0.126, grip)
      disc(black, 1.529 * s, 1.685, 0.54, 0.59, 0.17)
      const g = group(s * 0.714, 1.041, 0.485)
      sticks.push(g)
      disc(tire, 0, 0, 0.047, 0.401, 0.171, g)
      disc(steel, 0, 0, 0.222, 0.19, 0.217, g)
      disc(black, 0, 0, 0.357, 0.319, 0.143, g)
      ring(paint, 0, 0, 0.437, 0.219, 0.019, g)
    }
    for (const a of [0, 1])
      box(
        steel,
        -1.529,
        1.685,
        0.681,
        a ? 0.252 : 0.876,
        a ? 0.876 : 0.252,
        0.141,
        0.059,
      )
    for (let i = 0; i < 4; i++)
      disc(
        [red, paint, lamp, steel][i],
        1.529 + 0.338 * Math.cos((i * pi) / 2),
        1.685 + 0.338 * Math.sin((i * pi) / 2),
        0.691,
        0.142,
        0.159,
      )
    return (t, a) =>
      sticks.forEach((g, i) => {
        g.rotation.x = 0.417 * Math.sin(t * 3)
        g.rotation.y = (i ? 1 : -1) * a * 0.494
      })
  }
}
