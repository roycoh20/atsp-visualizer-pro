
import { CostMatrix, Tour } from './types'

export function tourCost(C: CostMatrix, tour: Tour): number {
  const n = tour.length
  let sum = 0
  for (let k = 0; k < n - 1; k++) sum += C[tour[k]][tour[k + 1]]
  sum += C[tour[n - 1]][tour[0]]
  return sum
}

export function delta2OptDirected(C: CostMatrix, tour: Tour, i: number, j: number): number {
  const n = tour.length
  const a = tour[(i - 1 + n) % n]
  const b = tour[i]
  const c = tour[j]
  const d = tour[(j + 1) % n]
  const remove = C[a][b] + C[c][d]
  const add = C[a][c] + C[b][d]
  return add - remove
}
