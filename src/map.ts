
import * as d3geo from 'd3-geo'
export type Projection = (lon: number, lat: number) => [number, number]
export function makeMercator(width: number, height: number, lonCenter=40, latCenter=30, scale=800): Projection {
  const proj = d3geo.geoMercator()
    .center([lonCenter, latCenter])
    .translate([width/2, height/2])
    .scale(scale)
  return (lon, lat) => proj([lon, lat]) as [number, number]
}
