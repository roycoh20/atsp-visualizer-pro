
import { CostMatrix, Tour } from '../types'
import { delta2OptDirected } from '../cost'

export function twoOptDirected(C: CostMatrix, init: Tour, maxIter = 100000): Tour {
  const n = init.length
  const tour = init.slice()
  let improved = true, iter = 0
  while (improved && iter < maxIter) {
    improved = false
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        const delta = delta2OptDirected(C, tour, i, j)
        if (delta < -1e-9) {
          reverseSegment(tour, i, j)
          improved = true
        }
        if (++iter >= maxIter) break
      }
      if (iter >= maxIter) break
    }
  }
  return tour
}

function reverseSegment(tour: Tour, i: number, j: number) {
  while (i < j) { const t = tour[i]; tour[i] = tour[j]; tour[j] = t; i++; j--; }
}
