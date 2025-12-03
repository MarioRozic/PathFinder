import { MapGrid, Position } from '../types';
import { MapParser } from './MapParser';

export class MapValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MapValidationError';
  }
}

export class MapValidator {
  private static readonly VALID_CHARACTERS = new Set([
    '@',
    'x',
    '|',
    '-',
    '+',
    ' ',
    ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i)), // A-Z
  ]);

  // validates the entire map according to all rules
  static validate(grid: MapGrid): void {
    this.validateCharacters(grid);
    this.validateStart(grid);
    this.validateEnd(grid);
    this.validateNoFakeTurns(grid);
    this.validateNoForks(grid);
  }

  // vaalidates that all characters are valid
  private static validateCharacters(grid: MapGrid): void {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const char = grid[row][col];
        if (char && !this.VALID_CHARACTERS.has(char)) {
          throw new MapValidationError(`Invalid character found: ${char}`);
        }
      }
    }
  }

  // validates that the start position (@) exists and there is exactly one
  private static validateStart(grid: MapGrid): void {
    const startPositions = MapParser.findStartPositions(grid);
    if (startPositions.length === 0) {
      throw new MapValidationError('Start positions (@) not found');
    }

    // validates that there is exactly one start character
    if (startPositions.length > 1) {
      throw new MapValidationError('Multiple start characters found');
    }
  }

  // validates that the end positions (x) exist and there is exactly one
  private static validateEnd(grid: MapGrid): void {
    const endPositions = MapParser.findEndPositions(grid);
    if (endPositions.length === 0) {
      throw new MapValidationError('End positions (x) not found');
    }
    if (endPositions.length > 1) {
      throw new MapValidationError('Multiple end characters found');
    }
  }

  //  Validates that there are no fake turns
  //  A fake turn is when + appears but doesn't actually change direction
  private static validateNoFakeTurns(grid: MapGrid): void {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        if (grid[row][col] === '+') {
          const neighbors = this.getPathNeighbors(grid, { row, col });
          const horizontal = neighbors.filter((n) => n.col === col).length;
          const vertical = neighbors.filter((n) => n.row === row).length;

          // A + should connect both horizontal and vertical paths
          // If it only has horizontal or only vertical connections, it's a fake turn
          if (neighbors.length === 2 && (horizontal === 2 || vertical === 2)) {
            throw new MapValidationError('Fake turn detected');
          }
        }
      }
    }
  }

  // Validates that there are no forks in the path
  // A fork is when a path character (excluding letters) has more than 2 connections
  // Letters can have more connections as they can be on corners
  private static validateNoForks(grid: MapGrid): void {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const char = grid[row][col];
        // Skip letters and start/end markers - they can have multiple connections
        if (char === '|' || char === '-' || char === '+') {
          const connections = this.countConnections(grid, { row, col });
          if (connections > 2) {
            throw new MapValidationError('Fork in path detected');
          }
        }
      }
    }
  }

  // Counts the number of path connections at a position
  private static countConnections(grid: MapGrid, position: Position): number {
    const neighbors = this.getPathNeighbors(grid, position);
    return neighbors.length;
  }

  // Gets all path neighbors of a position
  private static getPathNeighbors(
    grid: MapGrid,
    position: Position
  ): Position[] {
    const neighbors: Position[] = [];
    const { row, col } = position;
    const char = MapParser.getCharacterAt(grid, position);

    const directions = [
      { row: row - 1, col }, // up
      { row: row + 1, col }, // down
      { row, col: col - 1 }, // left
      { row, col: col + 1 }, // right
    ];

    for (const dir of directions) {
      const neighborChar = MapParser.getCharacterAt(grid, dir);
      if (
        this.isPathCharacter(neighborChar) &&
        this.isConnected(char, neighborChar, position, dir)
      ) {
        neighbors.push(dir);
      }
    }

    return neighbors;
  }

  // Checks if a character is part of the path
  private static isPathCharacter(char: string): boolean {
    return (
      char === '|' ||
      char === '-' ||
      char === '+' ||
      char === '@' ||
      char === 'x' ||
      this.isLetter(char)
    );
  }

  // Checks if a character is a letter (A-Z)
  private static isLetter(char: string): boolean {
    return /^[A-Z]$/.test(char);
  }

  // Checks if two characters are connected based on their positions
  private static isConnected(
    char1: string,
    char2: string,
    pos1: Position,
    pos2: Position
  ): boolean {
    const isVertical = pos1.col === pos2.col;
    const isHorizontal = pos1.row === pos2.row;

    // Vertical connection: |, +, letters, @, x
    if (isVertical) {
      const validVertical = ['|', '+', '@', 'x'];
      return (
        (validVertical.includes(char1) || this.isLetter(char1)) &&
        (validVertical.includes(char2) || this.isLetter(char2))
      );
    }

    // Horizontal connection: -, +, letters, @, x
    if (isHorizontal) {
      const validHorizontal = ['-', '+', '@', 'x'];
      return (
        (validHorizontal.includes(char1) || this.isLetter(char1)) &&
        (validHorizontal.includes(char2) || this.isLetter(char2))
      );
    }

    return false;
  }
}
