import { Direction, MapGrid, PathResult, Position } from '../types';
import { MapParser } from './MapParser';

export class FollowPath {
  private grid: MapGrid;
  private currentPosition: Position;
  private currentDirection: Direction | null = null;
  private collectedLetters: string[] = [];
  private path: string[] = [];
  private visitedPositions: Set<string> = new Set();

  constructor(grid: MapGrid, startPosition: Position) {
    this.grid = grid;
    this.currentPosition = startPosition;
  }

  // Follows the path from start to end and collects letters
  findPath(): PathResult {
    this.visitedPositions.clear();
    this.collectedLetters = [];
    this.path = [];
    this.currentDirection = null;

    // Add start character
    this.addToPath('@');
    this.markVisited(this.currentPosition);

    // Determine initial direction
    this.currentDirection = this.findInitialDirection();
    if (!this.currentDirection) {
      throw new Error('Cannot determine initial direction from start position');
    }

    // Follow the path
    while (true) {
      const currentChar = MapParser.getCharacterAt(
        this.grid,
        this.currentPosition
      );

      // If we're at a + or letter, update direction first
      // Also check | and - in case they act as intersections
      if (currentChar === '+' || this.isLetter(currentChar) || currentChar === '|' || currentChar === '-') {
        this.updateDirection();
      }

      // Move to next position
      let nextPosition = this.getNextPosition();
      if (!nextPosition) {
        throw new Error('Broken path: cannot find next position');
      }

      let nextChar = MapParser.getCharacterAt(this.grid, nextPosition);

      // Check if we've reached the end
      if (nextChar === 'x') {
        this.currentPosition = nextPosition;
        this.addToPath('x');
        break;
      }

      // Check if the path is broken (empty or invalid character)
      // Special case: allow going through intersections (| crossing - or - crossing |)
      const isIntersection = (currentChar === '|' || currentChar === '-') && 
                            (nextChar === '|' || nextChar === '-' || nextChar === '+');
      
      if (
        !nextChar ||
        nextChar === ' ' ||
        (!this.isValidPathCharacter(nextChar, this.currentDirection!) && !isIntersection)
      ) {
        // Try to find a new direction (might be at a turn)
        const newDirection = this.findNewDirection();
        if (!newDirection) {
          throw new Error('Broken path: cannot continue from current position');
        }
        this.currentDirection = newDirection;
        // Retry with new direction
        continue;
      }

      // Check if we're going in circles (infinite loop protection)
      // Allow revisiting + (turns), letters (they can be on corners), and | or - (intersections)
      const nextKey = this.positionKey(nextPosition);
      const isAllowedRevisit = nextChar === '+' || 
                               this.isLetter(nextChar) || 
                               nextChar === '|' || 
                               nextChar === '-' ||
                               currentChar === '+' ||
                               currentChar === '|' ||
                               currentChar === '-';
      
      if (this.visitedPositions.has(nextKey) && !isAllowedRevisit) {
        throw new Error('Broken path: circular path detected');
      }

      // Move to next position
      this.currentPosition = nextPosition;

      // Collect letter if it's a letter and we haven't visited this position before
      if (this.isLetter(nextChar) && !this.isVisited(this.currentPosition)) {
        this.collectedLetters.push(nextChar);
      }

      // Add character to path
      this.addToPath(nextChar);
      this.markVisited(this.currentPosition);
    }

    return {
      letters: this.collectedLetters.join(''),
      path: this.path.join(''),
    };
  }

  // Adds a character to the path
  private addToPath(char: string): void {
    this.path.push(char);
  }

  // Marks a position as visited
  private markVisited(position: Position): void {
    this.visitedPositions.add(this.positionKey(position));
  }

  // Checks if a position has been visited
  private isVisited(position: Position): boolean {
    return this.visitedPositions.has(this.positionKey(position));
  }

  // Creates a unique key for a position
  private positionKey(position: Position): string {
    return `${position.row},${position.col}`;
  }

  // Finds the initial direction from the start position
  private findInitialDirection(): Direction | null {
    const { row, col } = this.currentPosition;
    const directions: Array<{ dir: Direction; pos: Position }> = [
      { dir: 'down', pos: { row: row + 1, col } },
      { dir: 'up', pos: { row: row - 1, col } },
      { dir: 'right', pos: { row, col: col + 1 } },
      { dir: 'left', pos: { row, col: col - 1 } },
    ];

    for (const { dir, pos } of directions) {
      const char = MapParser.getCharacterAt(this.grid, pos);
      if (this.isValidPathCharacter(char, dir)) {
        return dir;
      }
    }

    return null;
  }

  // Checks if a character is valid for a given direction
  private isValidPathCharacter(char: string, direction: Direction): boolean {
    if (!char || char === ' ') return false;

    const isVertical = direction === 'up' || direction === 'down';
    const isHorizontal = direction === 'left' || direction === 'right';

    if (isVertical) {
      return (
        char === '|' || char === '+' || char === 'x' || this.isLetter(char)
      );
    }

    if (isHorizontal) {
      return (
        char === '-' || char === '+' || char === 'x' || this.isLetter(char)
      );
    }

    return false;
  }

  // Checks if a character is a letter (A-Z)
  private isLetter(char: string): boolean {
    return /^[A-Z]$/.test(char);
  }

  // Gets the next position based on current direction
  private getNextPosition(): Position | null {
    if (!this.currentDirection) return null;

    const { row, col } = this.currentPosition;
    const nextPositions: Record<Direction, Position> = {
      up: { row: row - 1, col },
      down: { row: row + 1, col },
      left: { row, col: col - 1 },
      right: { row, col: col + 1 },
    };

    return nextPositions[this.currentDirection];
  }

  // Finds a new direction when at a turn or letter
  // Excludes the direction we came from
  private findNewDirection(): Direction | null {
    if (!this.currentDirection) return null;

    const { row, col } = this.currentPosition;
    const oppositeDirection: Record<Direction, Direction> = {
      up: 'down',
      down: 'up',
      left: 'right',
      right: 'left',
    };

    const directions: Array<{ dir: Direction; pos: Position }> = [
      { dir: 'down', pos: { row: row + 1, col } },
      { dir: 'up', pos: { row: row - 1, col } },
      { dir: 'right', pos: { row, col: col + 1 } },
      { dir: 'left', pos: { row, col: col - 1 } },
    ];

    // Don't go back the way we came
    const cameFrom = oppositeDirection[this.currentDirection];

    for (const { dir, pos } of directions) {
      if (dir === cameFrom) continue;

      const char = MapParser.getCharacterAt(this.grid, pos);
      if (this.isValidPathCharacter(char, dir)) {
        return dir;
      }
    }

    return null;
  }

  // Updates the direction when encountering a turn (+) or intersection
  private updateDirection(): void {
    const char = MapParser.getCharacterAt(this.grid, this.currentPosition);

    if (char === '+') {
      // At a turn, first try to continue straight
      const nextPos = this.getNextPosition();
      if (nextPos && this.currentDirection) {
        const nextChar = MapParser.getCharacterAt(this.grid, nextPos);
        if (this.isValidPathCharacter(nextChar, this.currentDirection)) {
          // Can continue straight, don't change direction
          return;
        }
      }
      // Can't continue straight, need to turn
      const newDirection = this.findNewDirection();
      if (newDirection) {
        this.currentDirection = newDirection;
      }
    } else if (char === '|' || char === '-') {
      // | and - can act as intersections
      // First try to continue straight through the intersection
      const nextPos = this.getNextPosition();
      if (nextPos && this.currentDirection) {
        const nextChar = MapParser.getCharacterAt(this.grid, nextPos);
        // Check if next character exists and is part of the path
        if (nextChar && nextChar !== ' ') {
          // Allow continuing through intersection even if character type doesn't match direction
          // This handles cases where | crosses - or vice versa
          if (this.isValidPathCharacter(nextChar, this.currentDirection) || 
              nextChar === '-' || nextChar === '|' || nextChar === '+') {
            // Can continue straight through the intersection
            return;
          }
        }
      }
      // Can't continue straight, might not need to turn at all if it's just a straight path
      // Only change direction if current path is blocked
    } else if (this.isLetter(char)) {
      // Letters can be on turns, so we might need to change direction
      // Check if we can continue in current direction
      const nextPos = this.getNextPosition();
      if (nextPos && this.currentDirection) {
        const nextChar = MapParser.getCharacterAt(this.grid, nextPos);
        if (!this.isValidPathCharacter(nextChar, this.currentDirection)) {
          // Need to change direction
          const newDirection = this.findNewDirection();
          if (newDirection) {
            this.currentDirection = newDirection;
          }
        }
      }
    }
  }
}
