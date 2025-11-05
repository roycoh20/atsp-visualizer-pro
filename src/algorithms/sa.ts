
import { CostMatrix, Tour } from '../types'
import { tourCost } from '../cost'

function twoDistinct(n: number): [number, number] {
  const i = Math.floor(Math.random() * n)
  let j = Math.floor(Math.random() * n)
  while (j === i) j = Math.floor(Math.random() * n)
  return i < j ? [i, j] : [j, i]
}
function swap(a: number[], i: number, j: number) { const t = a[i]; a[i] = a[j]; a[j] = t }

export function simulatedAnnealing(C: CostMatrix, init: Tour, steps = 40000): Tour {
  let curr = init.slice()
  let currCost = tourCost(C, curr)
  let best = curr.slice(), bestCost = currCost
  for (let t = 1; t <= steps; t++) {
    const [i, j] = twoDistinct(curr.length)
    swap(curr, i, j)
    const newCost = tourCost(C, curr)
    const T = 0.5 / Math.sqrt(t)
    const accept = newCost < currCost || Math.random() < Math.exp((currCost - newCost) / (T + 1e-9))
    if (accept) {
      currCost = newCost
      if (newCost < bestCost) { best = curr.slice(); bestCost = newCost }
    } else {
      swap(curr, i, j)
    }
  }
  return best
}
