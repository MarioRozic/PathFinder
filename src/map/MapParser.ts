import { MapGrid, Position } from '../types';

export class MapParser {
  static parse(input: string[][]): MapGrid {
    return input.map((row) => [...row]);
  }

  // Finds the start position (@) in the map
  static findStartPositions(grid: MapGrid): Position[] {
    const positions: Position[] = [];
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        if (grid[row][col] === '@') {
          positions.push({ row, col });
        }
      }
    }
    return positions;
  }

  // Finds all end positions (x) in the map
  static findEndPositions(grid: MapGrid): Position[] {
    const positions: Position[] = [];
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        if (grid[row][col] === 'x') {
          positions.push({ row, col });
        }
      }
    }
    return positions;
  }

  // Gets the character at a specific position, or empty string if out of bounds
  static getCharacterAt(grid: MapGrid, position: Position): string {
    if (
      position.row < 0 ||
      position.row >= grid.length ||
      position.col < 0 ||
      position.col >= (grid[position.row]?.length ?? 0)
    ) {
      return '';
    }
    return grid[position.row][position.col] || '';
  }
}
