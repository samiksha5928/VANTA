const pi = Math.PI
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

import { items } from './catalog.js'
import { extraModel } from './collection.js'
const sides = [-1, 1]
export function build(id, env) {
  const root = new T.Group()
  const mat = (color, shine = 50, reflectivity = 0.15) =>
    new T.MeshPhongMaterial({
      color,
      shininess: shine,
      specular: 0x666666,
      envMap: env,
      reflectivity,
      combine: T.AddOperation,
      side: T.DoubleSide,
    })
  const paint = mat(items[id][3], 105, 0.24),
    dark = mat(0x101218, 70, 0.09),
    tire = mat(0x101114, 10, 0.012),
    steel = mat(0x666970, 80, 0.33),
    black = mat(0x030405, 20, 0.008),
    glass = mat(0x071121, 120, 0.36),
    white = mat(0xd9dce1, 80, 0.18)
  const glow = (color) => new T.MeshBasicMaterial({ color, side: T.DoubleSide })
  const lamp = glow(0xe9ffff),
    red = glow(0xff182d),
    energy = glow(items[id][3])
  const spin = [],
    wings = []
  let spoiler, body, head
  function add(g, m, x = 0, y = 0, z = 0, parent = root) {
    const mesh = new T.Mesh(g, m)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  function group(x, y, z, parent = root) {
    const g = new T.Group()
    g.position.set(x, y, z)
    parent.add(g)
    return g
  }
  function box(m, x, y, z, w, h, d, r = 0, p = root) {
    return add(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      m,
      x,
      y,
      z,
      p,
    )
  }
  function ball(m, x, y, z, a, b, c, p = root) {
    const o = add(new T.SphereGeometry(1, 26, 18), m, x, y, z, p)
    o.scale.set(a, b, c)
    return o
  }
  function tube(m, a, b, r, q = r, p = root, n = 14) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      D = B.clone().sub(A)
    const o = add(new T.CylinderGeometry(q, r, D.length(), n), m, 0, 0, 0, p)
    o.position.copy(A.lerp(B, 0.5))
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), D.normalize())
    return o
  }
  function line(m, pts, r, p = root) {
    return add(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
        pts.length * 5,
        r,
        7,
        false,
      ),
      m,
      0,
      0,
      0,
      p,
    )
  }
  function panel(m, pts, p = root) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3))
    const f = []
    for (let j = 2; j < pts.length; j++) f.push(0, j - 1, j)
    g.setIndex(f)
    g.computeVertexNormals()
    return add(g, m, 0, 0, 0, p)
  }
  // Cross sections run from the nose to the tail. Each row contains x, base, height and half-width.
  function shell(m, rows, profile, p = root, arches = false) {
    const positions = [],
      faces = []
    for (let i = 0; i < rows.length; i++) {
      const [x, b, h, w] = rows[i]
      profile.forEach(([z, t], j) => {
        const k = positions.length / 3,
          l = profile.length
        let y = b + (h - b) * t
        if (arches && Math.abs(z) > 0.91) {
          const dx = Math.min(Math.abs(x + 1.79), Math.abs(x - 1.78))
          if (dx < 0.77)
            y = Math.max(
              y,
              0.69 + Math.sqrt(0.77 ** 2 - dx ** 2) + 0.055 * (1 - Math.abs(z)),
            )
        }
        positions.push(x, y, w * z)
        if (i && j) faces.push(k - l - 1, k - l, k, k - l - 1, k, k - 1)
      })
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setIndex(faces)
    g.computeVertexNormals()
    return add(g, m, 0, 0, 0, p)
  }
  function ring(m, x, y, z, r, width, p = root) {
    return add(new T.TorusGeometry(r, width, 12, 56), m, x, y, z, p)
  }
  function wheel(x, z, bike = false) {
    const g = group(x, 0.69, z)
    spin.push(g)
    const width = bike ? 0.29 : 0.43
    tube(tire, [0, 0, -width / 2], [0, 0, width / 2], 0.677, 0.677, g, 64)
    for (const s of sides) {
      const a = (s * width) / 2
      ring(tire, 0, 0, a * 0.86, 0.6, 0.084, g)
      ring(dark, 0, 0, a * 1.04, 0.545, 0.026, g)
      ring(steel, 0, 0, a * 1.09, 0.501, 0.013, g)
      tube(black, [0, 0, a], [0, 0, a * 1.08], 0.5, 0.5, g, 48)
      tube(steel, [0, 0, a * 1.08], [0, 0, a * 1.1], 0.369, 0.369, g, 44)
      box(paint, 0.31, 0, a * 1.12, 0.13, 0.38, 0.062, 0.04, g)
      for (let j = 0; j < 10; j++) {
        const t = (j * pi) / 5
        const o = box(
          dark,
          Math.sin(t) * 0.28,
          Math.cos(t) * 0.28,
          a * 1.23,
          0.065,
          0.47,
          0.055,
          0.012,
          g,
        )
        o.rotation.z = -t + 0.13
        for (let k = 0; k < 2; k++) {
          const h = t + k * 0.28
          ball(
            black,
            0.323 * Math.cos(h),
            0.323 * Math.sin(h),
            a * 1.112,
            0.015,
            0.015,
            0.008,
            g,
          )
        }
      }
      tube(steel, [0, 0, a * 1.23], [0, 0, a * 1.4], 0.125, 0.085, g)
      tube(dark, [0, 0, a * 1.4], [0, 0, a * 1.44], 0.073, 0.073, g)
    }
  }
  if (id === 0) {
    const stations = [
      [-2.98, 0.24, 0.85, 0.92],
      [-2.74, 0.21, 1.08, 1.1],
      [-2.48, 0.22, 1.25, 1.17],
      [-1.78, 0.24, 1.53, 1.21],
      [-1.1, 0.21, 1.32, 1.15],
      [0, 0.21, 1.24, 1.11],
      [1, 0.22, 1.41, 1.2],
      [1.78, 0.24, 1.57, 1.26],
      [2.52, 0.24, 1.42, 1.21],
      [2.91, 0.32, 1.26, 1.08],
    ]
    const rows = []
    stations.slice(1).forEach((b, i) => {
      const a = stations[i],
        steps = Math.ceil((b[0] - a[0]) * 36)
      for (let k = 0; k < steps; k++)
        rows.push(a.map((v, j) => v + ((b[j] - v) * k) / steps))
    })
    rows.push(stations.at(-1))
    const profile = [
      [1, 0],
      [1, 0.58],
      [0.98, 0.86],
      [0.91, 0.99],
      [0.78, 1],
      [0.61, 0.9],
      [0.27, 0.86],
      [0, 0.87],
    ]
    shell(
      paint,
      rows,
      [
        ...profile,
        ...profile
          .slice(0, -1)
          .reverse()
          .map(([z, t]) => [-z, t]),
      ],
      root,
      true,
    )
    box(black, 0, 0.52, 0, 5.57, 0.58, 1.82, 0.12)
    box(dark, 0, 0.21, 0, 5.7, 0.12, 1.84, 0.04)
    const cabin = [
      [-1.44, 1.12, 1.24, 0.99],
      [-1.21, 1.1, 1.49, 1],
      [-0.42, 1.11, 1.97, 0.975],
      [-0.18, 1.12, 2.035, 0.97],
      [0.61, 1.18, 2.04, 0.99],
      [0.89, 1.2, 1.95, 1.02],
      [1.77, 1.27, 1.48, 1.06],
    ]
    shell(glass, cabin, [
      [1, 0],
      [0.96, 0.35],
      [0.78, 0.92],
      [0.69, 0.98],
      [0, 1],
      [-0.69, 0.98],
      [-0.78, 0.92],
      [-0.96, 0.35],
      [-1, 0],
    ])
    box(paint, 0.22, 2.017, 0, 1.14, 0.075, 1.39, 0.037)
    box(paint, -2.936, 0.54, 0, 0.11, 0.59, 1.89, 0.06)
    box(black, -2.987, 0.445, 0, 0.07, 0.35, 1.82, 0.03)
    box(dark, -2.848, 0.213, 0, 0.48, 0.086, 2.16, 0.04)
    box(black, 2.87, 0.8, 0, 0.12, 0.91, 2.14, 0.055)
    box(red, 2.94, 1.12, 0, 0.02, 0.055, 1.98)
    spoiler = group(2.6, 1.49, 0)
    box(dark, 0, 0, 0, 0.39, 0.062, 2.47, 0.03, spoiler)
    for (const s of sides) {
      wheel(-1.79, s * 0.977)
      wheel(1.78, s * 1.015)
      const mir = (pts) => pts.map(([x, y, z]) => [x, y, z * s])
      const strip = (m, pts, r) => line(m, mir(pts), r)
      strip(
        paint,
        [
          [-1.42, 1.29, 0.93],
          [-0.4, 1.94, 0.77],
          [-0.15, 2.005, 0.71],
          [0.71, 2, 0.745],
          [1.67, 1.47, 1.02],
        ],
        0.047,
      )
      strip(
        dark,
        [
          [0.54, 2, 0.75],
          [0.68, 1.71, 0.859],
          [0.78, 1.36, 1.03],
        ],
        0.048,
      )
      panel(
        paint,
        mir([
          [0.72, 1.99, 0.75],
          [1.88, 1.51, 1],
          [1.11, 1.43, 1.05],
        ]),
      )
      strip(
        paint,
        [
          [-1.39, 1.24, 1.04],
          [0, 1.224, 1.02],
          [1.72, 1.49, 1.12],
        ],
        0.038,
      )
      strip(
        dark,
        [
          [-0.82, 1.23, 1.046],
          [-0.73, 1.4, 1.21],
        ],
        0.026,
      )
      ball(paint, -0.74, 1.414, s * 1.23, 0.153, 0.067, 0.105)
      box(dark, -0.03, 0.24, s * 1.112, 2.06, 0.12, 0.145, 0.035)
      panel(
        dark,
        mir([
          [0.16, 0.48, 1.15],
          [0.96, 1.14, 1.198],
          [0.82, 0.49, 1.196],
        ]),
      )
      strip(
        paint,
        [
          [-0.93, 0.32, 1.14],
          [0.25, 0.38, 1.16],
          [0.94, 0.89, 1.21],
        ],
        0.033,
      )
      strip(
        dark,
        [
          [-0.91, 1.21, 1.12],
          [-0.883, 0.84, 1.156],
          [-0.74, 0.42, 1.15],
        ],
        0.009,
      )
      box(dark, 0.43, 1.118, s * 1.136, 0.21, 0.036, 0.04, 0.012)
      const lights = mir([
        [-2.999, 0.735, 0.37],
        [-2.993, 0.82, 0.94],
        [-2.611, 1.166, 1.014],
        [-2.732, 1.031, 0.703],
      ])
      panel(black, lights)
      for (let k = 0; k < 2; k++)
        strip(
          lamp,
          [
            [-3.004, 0.756 + k * 0.055, 0.431 + k * 0.122],
            [-2.993, 0.818 + k * 0.037, 0.845 + k * 0.059],
            [-2.72 + k * 0.035, 1.075 + k * 0.03, 0.99],
          ],
          0.017,
        )
      strip(
        dark,
        [
          [-2.731, 1.006, 0.54],
          [-2.26, 1.24, 0.648],
          [-1.4, 1.34, 0.72],
        ],
        0.012,
      )
      strip(
        paint,
        [
          [-3.02, 0.254, 0.655],
          [-3.04, 0.425, 0.548],
          [-3.014, 0.636, 0.496],
        ],
        0.044,
      )
      for (let k = 0; k < 3; k++)
        box(dark, -3.033, 0.36 + 0.08 * k, s * 0.794, 0.025, 0.024, 0.223)
      box(dark, 2.57, 1.392, s * 0.69, 0.096, 0.26, 0.055)
      box(dark, 0, 0, s * 1.21, 0.41, 0.15, 0.045, 0.018, spoiler)
      tube(steel, [2.86, 0.48, s * 0.73], [3.01, 0.48, s * 0.73], 0.107)
      tube(black, [3.011, 0.48, s * 0.73], [3.018, 0.48, s * 0.73], 0.085)
    }
  }
  if (id === 1) {
    wheel(-1.6, 0, true)
    wheel(1.52, 0, true)
    tube(dark, [0, 0.9, -0.39], [0, 0.9, 0.39], 0.56, 0.56, root, 32)
    box(dark, 0.12, 1.35, 0, 1.52, 0.42, 0.71, 0.16)
    ball(paint, -0.48, 1.65, 0, 0.72, 0.44, 0.52)
    box(tire, 0.56, 1.64, 0, 1.16, 0.19, 0.68, 0.085).rotation.z = 0.12
    box(paint, 1.26, 1.87, 0, 1.12, 0.21, 0.55, 0.1).rotation.z = 0.3
    box(red, 1.8, 2.024, 0, 0.05, 0.1, 0.45)
    ball(dark, -1.34, 1.825, 0, 0.43, 0.34, 0.418)
    ball(lamp, -1.682, 1.812, 0, 0.12, 0.106, 0.298)
    box(glass, -1.238, 2.113, 0, 0.073, 0.62, 0.58, 0.035).rotation.z = -0.72
    tube(dark, [-0.98, 2.13, -0.76], [-0.98, 2.13, 0.76], 0.051)
    for (const s of sides) {
      tube(steel, [-1.61, 0.69, s * 0.23], [-1.2, 1.74, s * 0.23], 0.057)
      tube(paint, [-1.36, 1.29, s * 0.23], [-1.05, 2.102, s * 0.23], 0.087)
      tube(steel, [1.52, 0.69, s * 0.25], [0.32, 0.78, s * 0.39], 0.096)
      tube(dark, [0.52, 0.8, s * 0.31], [1.29, 1.86, s * 0.21], 0.069)
      tube(paint, [0.61, 1.55, s * 0.32], [0.27, 0.97, s * 0.46], 0.063)
      tube(dark, [-0.23, 0.91, s * 0.4], [0.31, 0.91, s * 0.4], 0.2)
      tube(steel, [0.08, 0.91, s * 0.44], [0.08, 0.91, s * 0.486], 0.242)
      tube(dark, [0.08, 0.91, s * 0.487], [0.08, 0.91, s * 0.499], 0.188)
      ring(energy, 0.08, 0.91, s * 0.504, 0.142, 0.014)
      const a = (m, pts) =>
        panel(
          m,
          pts.map(([x, y, z]) => [x, y, s * z]),
        )
      a(paint, [
        [-1.75, 1.99, 0.21],
        [-0.64, 1.93, 0.53],
        [0.15, 1.48, 0.48],
        [-0.81, 1.02, 0.46],
      ])
      a(paint, [
        [-0.831, 1.17, 0.44],
        [-0.31, 1.41, 0.54],
        [-0.47, 0.54, 0.39],
        [0.53, 0.41, 0.33],
        [-0.65, 0.35, 0.36],
      ])
      a(black, [
        [-1.21, 1.66, 0.49],
        [-0.31, 1.6, 0.56],
        [-0.72, 1.39, 0.55],
      ])
      tube(dark, [0.61, 0.43, s * 0.415], [1.61, 0.99, s * 0.416], 0.087, 0.154)
      tube(
        steel,
        [1.54, 0.95, s * 0.416],
        [1.656, 1.015, s * 0.416],
        0.166,
        0.146,
      )
      tube(black, [1.65, 1.015, s * 0.416], [1.67, 1.028, s * 0.416], 0.113)
    }
  }
  if (id === 2) {
    body = group(0, 0, 0)
    head = group(0, 4.04, 0, body)
    const armor = (m, x, y, z, a, b, c, p = body) => {
      const o = add(new T.DodecahedronGeometry(1, 0), m, x, y, z, p)
      o.scale.set(a, b, c)
      return o
    }
    armor(dark, 0, 2.83, 0, 0.92, 1, 0.54)
    armor(steel, 0, 2.17, 0, 0.63, 0.42, 0.43)
    for (let i = 0; i < 3; i++)
      box(
        dark,
        0,
        2.34 + i * 0.19,
        0.35,
        0.73 + i * 0.07,
        0.17,
        0.24,
        0.04,
        body,
      )
    armor(dark, 0, 0, 0, 0.59, 0.68, 0.55, head)
    armor(black, 0, -0.04, 0.232, 0.518, 0.44, 0.401, head)
    armor(steel, 0, -0.281, 0.402, 0.298, 0.278, 0.22, head)
    box(paint, 0, 0.422, 0.08, 0.145, 0.338, 0.71, 0.06, head)
    for (const s of sides) {
      const plate = (m, pts, p = body) =>
        panel(
          m,
          pts.map(([x, y, z]) => [x * s, y, z]),
          p,
        )
      plate(
        energy,
        [
          [0, 0.004, 0.646],
          [0.435, 0.173, 0.428],
          [0.29, 0.002, 0.527],
          [0.035, -0.063, 0.64],
        ],
        head,
      )
      armor(steel, s * 0.469, 0.002, 0, 0.159, 0.273, 0.26, head)
      armor(dark, s * 0.409, 3.22, 0.292, 0.56, 0.4, 0.36)
      plate(paint, [
        [0, 3.029, 0.707],
        [0.775, 3.402, 0.516],
        [0.42, 3.052, 0.602],
        [0, 2.86, 0.64],
      ])
      armor(paint, s * 0.997, 3.279, 0, 0.492, 0.39, 0.544)
      tube(dark, [s * 0.92, 3.25, 0], [s * 1.23, 2.651, 0.08], 0.3, 0.204, body)
      armor(steel, s * 1.24, 2.62, 0.087, 0.26, 0.26, 0.258)
      armor(dark, s * 1.33, 2.327, 0.169, 0.35, 0.498, 0.335)
      armor(black, s * 1.411, 1.884, 0.215, 0.235, 0.28, 0.24)
      tube(
        energy,
        [s * 1.44, 1.912, 0.29],
        [s * 2.11, 0.55, 0.49],
        0.082,
        0.009,
        body,
      )
      tube(
        black,
        [s * 0.352, 2.051, 0],
        [s * 0.52, 1.21, 0],
        0.323,
        0.254,
        body,
      )
      armor(dark, s * 0.439, 1.651, 0.072, 0.388, 0.56, 0.376)
      armor(steel, s * 0.524, 1.203, 0.174, 0.301, 0.289, 0.237)
      armor(dark, s * 0.559, 0.75, 0.012, 0.389, 0.6, 0.353)
      armor(paint, s * 0.564, 0.817, 0.316, 0.145, 0.442, 0.078)
      box(black, s * 0.623, 0.215, 0.16, 0.58, 0.424, 0.898, 0.118, body)
      tube(
        steel,
        [s * 0.582, 3.182, -0.272],
        [s * 1.076, 3.953, -0.455],
        0.088,
        0.063,
        body,
      )
    }
    root.rotation.y = -0.37
  }
  if (id === 3) {
    body = group(0, 0.94, 0)
    const shape = [
      [1, 0],
      [0.82, 0.83],
      [0, 1],
      [-0.82, 0.83],
      [-1, 0],
      [0, -0.16],
      [1, 0],
    ]
    shell(
      white,
      [
        [-3.3, 0, 0.08, 0.064],
        [-1.4, -0.19, 0.324, 0.55],
        [0.8, -0.35, 0.49, 0.83],
        [2.45, -0.24, 0.28, 0.43],
      ],
      shape,
      body,
    )
    shell(
      glass,
      [
        [-1.79, 0.179, 0.184, 0.154],
        [-0.5, 0.289, 0.812, 0.39],
        [0.133, 0.31, 0.85, 0.471],
        [0.79, 0.328, 0.464, 0.431],
      ],
      shape,
      body,
    )
    for (const s of sides) {
      const g = group(0, 0, 0.55 * s, body)
      wings.push(g)
      const wing = (m, pts) =>
        panel(
          m,
          pts.map(([x, y, z]) => [x, y, s * z]),
          g,
        )
      wing(dark, [
        [-1.37, 0, -0.28],
        [1.96, 0.03, 2.66],
        [1.668, 0, 0.2],
      ])
      wing(paint, [
        [-1.409, 0.034, -0.28],
        [1.96, 0.063, 2.66],
        [1.412, 0.069, 0.86],
      ])
      wing(steel, [
        [0.242, 0.062, 0.15],
        [2.305, 0.151, 2.32],
        [1.966, 0.11, 0.18],
      ])
      wing(white, [
        [0.36, 0.053, 0.85],
        [2.069, 0.031, 2.762],
        [2.277, 0.09, 2.445],
      ])
      tube(
        dark,
        [0.22, 0.124, s * 0.27],
        [2.48, 0.114, s * 0.27],
        0.35,
        0.46,
        g,
        12,
      )
      tube(
        steel,
        [2.331, 0.114, s * 0.27],
        [2.64, 0.114, s * 0.27],
        0.494,
        0.339,
        g,
        12,
      )
      tube(
        energy,
        [2.641, 0.114, s * 0.27],
        [2.675, 0.114, s * 0.27],
        0.263,
        0.257,
        g,
      )
      wing(paint, [
        [0.761, 0.386, 0.23],
        [2.17, 1.506, 0.756],
        [2.266, 0.34, 0.38],
      ])
      tube(
        dark,
        [1.08, 0.054, 2.395 * s],
        [2.63, 0.054, 2.395 * s],
        0.061,
        0.147,
        g,
      )
      tube(
        energy,
        [1.079, 0.054, 2.395 * s],
        [1.7, 0.054, 2.395 * s],
        0.074,
        0.084,
        g,
      )
    }
  }
  const animate = extraModel(id, {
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
    panel,
  })
  return {
    root,
    paint,
    energy,
    update(t, action) {
      animate?.(t, action)
      for (const wheel of spin) wheel.rotation.z = t * (id === 1 ? 4 : 1.45)
      if (spoiler) {
        spoiler.rotation.z = action * 0.32
        spoiler.position.y = 1.49 + 0.137 * action
      }
      if (head) {
        body.position.y = 0.044 * Math.sin(t * 2)
        head.rotation.y = 0.46 * Math.sin(t * 1.45)
        body.rotation.y = 0.16 * Math.sin(t)
        energy.color.copy(paint.color).multiplyScalar(1 + 0.88 * action)
      }
      if (id === 3) {
        body.position.y = 0.94 + 0.13 * Math.sin(t * 1.89)
        wings.forEach(
          (g, i) => (g.rotation.x = (i ? 1 : -1) * (0.09 + action * 0.67)),
        )
      }
    },
  }
}
