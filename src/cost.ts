import { CostMatrix, Tour, Node } from "./types"

export function genAsymmetricCosts(nodes: Node[], wind = 0): CostMatrix {
  const n = nodes.length
  const C: number[][] = Array.from({ length: n }, () => Array(n).fill(0))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) { C[i][j] = 1e9; continue } // avoid self-loop
      const dx = nodes[j].x - nodes[i].x
      const dy = nodes[j].y - nodes[i].y
      const d  = Math.hypot(dx, dy) + 1e-6
      // wind: eastward cheaper, westward costlier
      const angle = Math.atan2(dy, dx)
      const dirComponent = Math.cos(angle) // +1 east, -1 west
      const factor = Math.max(0.1, 1 + wind * dirComponent)
      C[i][j] = d * factor
    }
  }
  return C as CostMatrix
}

export function tourCost(C: CostMatrix, t: Tour): number {
  let s = 0
  for (let k = 0; k < t.length; k++) {
    const a = t[k], b = t[(k + 1) % t.length]
    s += C[a][b]
  }
  return s
}

// 2-opt delta for DIRECTED costs: recompute cost after reversing (i+1..k)
export function delta2OptDirected(C: CostMatrix, tour: Tour, i: number, k: number): number {
  const newTour = tour.slice()
  let a = i + 1, b = k
  while (a < b) {
    const t = newTour[a]
    newTour[a] = newTour[b]
    newTour[b] = t
    a++; b--
  }
  return tourCost(C, newTour) - tourCost(C, tour)
}
