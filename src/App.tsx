
import React, { useMemo, useState } from 'react'
import { Node, CostMatrix, Tour, Algorithm } from './types'
import { nearestNeighbor } from './algorithms/nn'
import { twoOptDirected } from './algorithms/twoopt'
import { threeOptDirected } from './algorithms/threeopt'
import { simulatedAnnealing } from './algorithms/sa'
import { antColony } from './algorithms/aco'
import { tourCost } from './cost'
import CanvasGraph from './CanvasGraph'
import { makeMercator } from './map'

const WIDTH = 1100, HEIGHT = 650

function genNodes(n=24): Node[] {
  return Array.from({length:n}, (_,i)=>({id:i, x:50+Math.random()*(WIDTH-100), y:50+Math.random()*(HEIGHT-100)}))
}
function genAsymmetricCosts(nodes: Node[], windFactor = 0.35): CostMatrix {
  const n = nodes.length, C: number[][] = Array.from({length:n},()=>Array(n).fill(0))
  for (let i=0;i<n;i++) for (let j=0;j<n;j++) {
    if (i===j) { C[i][j]=1e9; continue }
    const dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y
    const base = Math.hypot(dx, dy)
    const wind = windFactor * Math.max(0, Math.cos((dx+dy)/140))
    C[i][j] = base * (1 + wind)
  }
  return C
}

export default function App() {
  const [nodes, setNodes] = useState<Node[]>(()=>genNodes(26))
  const [wind, setWind] = useState(0.35)
  const [algo, setAlgo] = useState<Algorithm>('SA')
  const [steps, setSteps] = useState(30000)
  const [useMap, setUseMap] = useState(true)

  const C: CostMatrix = useMemo(()=>genAsymmetricCosts(nodes, wind), [nodes, wind])
  const seed: Tour = useMemo(()=>nearestNeighbor(C, 0), [C])

  const result: Tour = useMemo(()=>{
    if (algo==='NN') return seed
    if (algo==='2OPT') return twoOptDirected(C, seed)
    if (algo==='3OPT') return threeOptDirected(C, seed)
    if (algo==='SA') return simulatedAnnealing(C, seed, steps)
    if (algo==='ACO') return antColony(C, 50, 15)
    return seed
  }, [C, seed, algo, steps])

  const costSeed = tourCost(C, seed), costBest = tourCost(C, result)

  const [mapPaths, setMapPaths] = useState<string[] | undefined>(undefined)

  React.useEffect(()=>{
    if (!useMap) { setMapPaths(undefined); return }
    fetch('/middle-east.geojson').then(r=>{
      if (!r.ok) throw new Error('no map')
      return r.json()
    }).then(geo => {
      const proj = makeMercator(WIDTH, HEIGHT, 40, 30, 900)
      const paths: string[] = []
      for (const f of geo.features || []) {
        const g = f.geometry
        if (!g) continue
        if (g.type === 'Polygon') {
          for (const ring of g.coordinates) {
            let s = 'M '
            for (let i=0;i<ring.length;i++) {
              const [lon, lat] = ring[i]
              const [x,y] = proj(lon, lat)
              s += `${x} ${y} L `
            }
            paths.push(s)
          }
        }
        if (g.type === 'MultiPolygon') {
          for (const poly of g.coordinates) {
            for (const ring of poly) {
              let s = 'M '
              for (let i=0;i<ring.length;i++) {
                const [lon, lat] = ring[i]
                const [x,y] = proj(lon, lat)
                s += `${x} ${y} L `
              }
              paths.push(s)
            }
          }
        }
      }
      setMapPaths(paths)
    }).catch(()=>setMapPaths(undefined))
  }, [useMap])

  function addNodeAt(x:number, y:number) {
    setNodes(prev => prev.concat({ id: prev.length, x, y }))
  }

  function randomize(n=nodes.length) {
    setNodes(Array.from({length:n}, (_,i)=>({id:i, x:50+Math.random()*(WIDTH-100), y:50+Math.random()*(HEIGHT-100)})))
  }

  return (
    <div className="container">
      <div className="panel">
        <div className="title">ATSP Visualization Pro (Directed)</div>
        <div className="subtitle">NN / 2-opt* / 3-opt* / SA / Ant Colony — optional Middle East map background</div>

        <div className="row" style={{marginBottom:12}}>
          <label>Algorithm:
            <select value={algo} onChange={e=>setAlgo(e.target.value as Algorithm)}>
              <option>NN</option>
              <option>2OPT</option>
              <option>3OPT</option>
              <option>SA</option>
              <option>ACO</option>
            </select>
          </label>
          <label>Wind: <input type="number" step={0.05} min={0} max={2} value={wind} onChange={e=>setWind(parseFloat(e.target.value || '0'))} /></label>
          {algo==='SA' && <label>SA steps: <input type="number" min={1000} max={2000000} value={steps} onChange={e=>setSteps(parseInt(e.target.value || '1000'))} /></label>}
          <button onClick={()=>randomize()}>Randomize nodes</button>
          <button className="primary" onClick={()=>setNodes(nodes.slice())}>Re-solve</button>
          <label style={{marginLeft:12}}><input type="checkbox" checked={useMap} onChange={e=>setUseMap(e.target.checked)} /> Middle East map</label>
          <span className="stat">Seed: {costSeed.toFixed(1)}</span>
          <span className="stat">Best: {costBest.toFixed(1)}</span>
        </div>

        <CanvasGraph nodes={nodes} tour={result} width={WIDTH} height={HEIGHT} onClick={addNodeAt} mapPaths={mapPaths} />
        <div className="mapAttribution">{useMap? "Drop a 'middle-east.geojson' into /public to enable the map outline" : ""}</div>
      </div>
    </div>
  )
}
