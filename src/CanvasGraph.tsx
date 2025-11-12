
import React, { useEffect, useRef } from 'react'
import { Node, Tour } from './types'

type Props = {
  nodes: Node[]
  tour: Tour
  width?: number
  height?: number
  onClick?: (x:number, y:number)=>void
  onNodeMove?: (id: number, x: number, y: number) => void
  mapPaths?: string[]
}

export default function CanvasGraph({
  nodes, tour, width = 1100, height = 650, onClick, onNodeMove, mapPaths
}: Props) {  const ref = useRef<HTMLCanvasElement | null>(null)
  const dragging = useRef<{id:number, dx:number, dy:number} | null>(null)

  function getMouse(e: MouseEvent) {
    const c = ref.current!
    const r = c.getBoundingClientRect()
    const x = (e.clientX - r.left) * (c.width / r.width)
    const y = (e.clientY - r.top)  * (c.height / r.height)
    return { x, y }
  }

  function pickNode(x:number, y:number) {
    const R = 8
    let best = -1, bestD = Infinity
    for (const p of nodes) {
      const d = Math.hypot(p.x - x, p.y - y)
      if (d < R && d < bestD) { bestD = d; best = p.id }
    }
    return best
  }

  useEffect(() => {
    const c = ref.current
    if (!c) return

    const onDown = (e: MouseEvent) => {
      const {x,y} = getMouse(e)
      const id = pickNode(x,y)
      if (id >= 0) {
        const p = nodes.find(n=>n.id===id)!
        dragging.current = { id, dx: x - p.x, dy: y - p.y }
      } else if (onClick) {
        onClick(x, y)
      }
    }

    const onMove = (e: MouseEvent) => {
      if (!dragging.current || !onNodeMove) return
      const {x,y} = getMouse(e)
      onNodeMove(dragging.current.id, x - dragging.current.dx, y - dragging.current.dy)
    }

    const onUp = () => { dragging.current = null }

    c.addEventListener('mousedown', onDown)
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      c.removeEventListener('mousedown', onDown)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [nodes, onClick, onNodeMove])

  useEffect(()=>{
    const c = ref.current!
    const g = c.getContext('2d')!
    g.clearRect(0,0,width,height)

    if (mapPaths && mapPaths.length) {
      g.save()
      g.strokeStyle = 'rgba(148, 163, 184, 0.35)'
      g.lineWidth = 1
      for (const path of mapPaths) {
        const tokens = path.split(/\s+/).filter(Boolean)
        g.beginPath()
        let i=0
        while (i<tokens.length) {
          const t = tokens[i++]
          if (t==='M' || t==='L') {
            const x = parseFloat(tokens[i++]), y = parseFloat(tokens[i++])
            if (t==='M') g.moveTo(x,y); else g.lineTo(x,y)
          }
        }
        g.stroke()
      }
      g.restore()
    }

    g.strokeStyle = '#93c5fd'
    g.lineWidth = 2
    for (let k=0;k<tour.length;k++) {
      const u = nodes[tour[k]], v = nodes[tour[(k+1)%tour.length]]
      drawArrow(g, u.x, u.y, v.x, v.y)
    }

    for (const n of nodes) {
      g.fillStyle = '#e5e7eb'
      g.beginPath(); g.arc(n.x, n.y, 5, 0, Math.PI*2); g.fill()
    }
  }, [nodes, tour, width, height, mapPaths])

  return <canvas ref={ref} width={width} height={height}
    className="canvas"
    onClick={e=>{
      if (!onClick) return
      const rect = (e.target as HTMLCanvasElement).getBoundingClientRect()
      onClick(e.clientX - rect.left, e.clientY - rect.top)
    }}
  />
}

function drawArrow(g: CanvasRenderingContext2D, x1:number, y1:number, x2:number, y2:number) {
  g.beginPath()
  g.moveTo(x1, y1)
  g.lineTo(x2, y2)
  g.stroke()
  const dx = x2 - x1, dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const ux = dx/len, uy = dy/len
  const hx = x2 - ux*10, hy = y2 - uy*10
  g.beginPath()
  g.moveTo(x2, y2)
  g.lineTo(hx - uy*5, hy + ux*5)
  g.lineTo(hx + uy*5, hy - ux*5)
  g.closePath()
  g.fillStyle = '#93c5fd'
  g.fill()
}
