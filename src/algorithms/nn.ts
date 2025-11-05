
import { CostMatrix, Tour } from '../types'

export function nearestNeighbor(C: CostMatrix, start = 0): Tour {
  const n = C.length
  const visited = new Array(n).fill(false)
  const tour: number[] = [start]
  visited[start] = true
  for (let i = 1; i < n; i++) {
    const u = tour[tour.length - 1]
    let best = -1, bestCost = Number.POSITIVE_INFINITY
    for (let v = 0; v < n; v++) {
      if (!visited[v] && u !== v && C[u][v] < bestCost) {
        best = v; bestCost = C[u][v]
      }
    }
    if (best === -1) for (let v = 0; v < n; v++) if (!visited[v]) { best = v; break }
    tour.push(best)
    visited[best] = true
  }
  return tour
}
