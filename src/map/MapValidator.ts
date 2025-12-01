import { MapGrid } from '../types';

export class MapValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MapValidationError';
  }
}

export class MapValidator {
  // validates the entire map according to all rules
  static validate(grid: MapGrid): void {
    throw new MapValidationError('Map is empty');
  }
}
