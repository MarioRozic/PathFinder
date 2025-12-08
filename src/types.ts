export interface PathResult {
  letters: string;
  path: string;
}

export type MapGrid = string[][];

export interface Position {
  row: number;
  col: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';
