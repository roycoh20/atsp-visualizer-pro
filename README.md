
# ATSP Visualizer Pro (Directed)
Upgraded visualization for the Asymmetric TSP with:
- **Algorithms**: Nearest Neighbor, **2-opt***, **3-opt***, **Simulated Annealing**, **Ant Colony (ACS)**.
- **Canvas renderer** with arrowheads and interactive click-to-add nodes.
- Optional **Middle East map** background (drop a `middle-east.geojson` in `/public`).

## Quickstart
```bash
npm install
npm run dev
```
Open the printed URL.

## Map (Middle East) Background
- Put a `middle-east.geojson` file inside `public/`. The app will try to fetch `/middle-east.geojson`.
- If missing, it simply renders without the map.
- You can export a region from many GIS sources as GeoJSON (countries or coastlines).

## Algorithms
- **NN**: directed nearest neighbor seed.
- **2-opt***: ATSP-safe edge exchange using directed delta.
- **3-opt***: a simplified 3-opt that evaluates a few reconnection variants.
- **SA**: simulated annealing with swap moves (works for directed).
- **ACO**: simple Ant Colony System (pheromone matrix, inverse-distance heuristic).
