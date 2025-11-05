
import { CostMatrix, Tour } from '../types'
import { tourCost } from '../cost'

export function antColony(C: CostMatrix, steps = 60, antsPerStep = 20, alpha=1, beta=4, rho=0.1): Tour {
  const n = C.length
  const tau = Array.from({length:n}, ()=>Array(n).fill(1))
  const eta = Array.from({length:n}, (_,i)=>Array(n).fill(0).map((_,j)=> i===j? 0 : 1/Math.max(1e-9, C[i][j])))

  let best: Tour = randomTour(n), bestCost = tourCost(C, best)

  for (let step=0; step<steps; step++) {
    const solutions: Tour[] = []
    for (let a=0; a<antsPerStep; a++) {
      const start = Math.floor(Math.random()*n)
      solutions.push(construct(C, tau, eta, start, alpha, beta))
    }
    for (const t of solutions) {
      const c = tourCost(C, t)
      if (c < bestCost) { best = t.slice(); bestCost = c }
    }
    for (let i=0;i<n;i++) for (let j=0;j<n;j++) tau[i][j] *= (1-rho)
    const dep = 1 / bestCost
    for (let k=0;k<n;k++) {
      const i = best[k], j = best[(k+1)%n]
      tau[i][j] += dep
    }
  }
  return best
}

function construct(C: CostMatrix, tau: number[][], eta: number[][], start: number, alpha:number, beta:number): Tour {
  const n = C.length, visited = new Array(n).fill(false)
  const tour: number[] = [start]
  visited[start] = true
  for (let r=1;r<n;r++) {
    const i = tour[tour.length-1]
    let sum = 0
    const probs = new Array(n).fill(0)
    for (let j=0;j<n;j++) if (!visited[j] && i!==j) {
      const val = Math.pow(tau[i][j], alpha) * Math.pow(eta[i][j], beta)
      probs[j] = val; sum += val
    }
    let rnd = Math.random()*sum, next = -1
    for (let j=0;j<n;j++) if (probs[j]>0) { rnd -= probs[j]; if (rnd<=0) { next=j; break } }
    if (next<0) for (let j=0;j<n;j++) if (!visited[j]) { next=j; break }
    tour.push(next); visited[next]=true
  }
  return tour
}

function randomTour(n: number): Tour {
  const t = Array.from({length:n},(_,i)=>i)
  for (let i=0;i<n;i++){ const j=(Math.random()*n)|0; const tmp=t[i]; t[i]=t[j]; t[j]=tmp }
  return t
}
