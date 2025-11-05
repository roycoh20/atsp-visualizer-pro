
import { CostMatrix, Tour } from '../types'
import { tourCost } from '../cost'

export function threeOptDirected(C: CostMatrix, init: Tour, sweeps = 2): Tour {
  let tour = init.slice()
  const n = tour.length

  for (let s = 0; s < sweeps; s++) {
    let improved = false
    for (let i = 0; i < n - 3; i++) {
      for (let j = i + 1; j < n - 2; j++) {
        for (let k = j + 1; k < n - 1; k++) {
          const best = best3OptReconnect(C, tour, i, j, k)
          if (best && best.delta < -1e-9) {
            tour = best.tour
            improved = true
          }
        }
      }
    }
    if (!improved) break
  }
  return tour
}

type Candidate = { tour: Tour, delta: number }

function best3OptReconnect(C: CostMatrix, tour: Tour, i: number, j: number, k: number): Candidate | null {
  const variants: Tour[] = []
  const base = tour.slice()

  const seg = (a:number,b:number) => base.slice(a, b+1)
  const rev = (arr:number[]) => arr.slice().reverse()

  const A = seg(0, i), B = seg(i+1, j), D = seg(j+1, k), E = base.slice(k+1)

  variants.push(A.concat(rev(B), D, E))       // case 1
  variants.push(A.concat(B, rev(D), E))       // case 2
  variants.push(A.concat(rev(B), rev(D), E))  // case 3
  variants.push(A.concat(D, B, E))            // case 4

  let best: Candidate | null = null
  const baseCost = tourCost(C, tour)
  for (const t of variants) {
    if (t.length !== tour.length) continue
    const delta = tourCost(C, t) - baseCost
    if (!best || delta < best.delta) best = { tour: t, delta }
  }
  return best
}
