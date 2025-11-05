
export type Node = { id: number; x: number; y: number, lat?: number, lon?: number }
export type CostMatrix = number[][]
export type Tour = number[]
export type Algorithm = 'NN' | '2OPT' | '3OPT' | 'SA' | 'ACO'
