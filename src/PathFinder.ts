import { MapParser } from './map/MapParser';
import { MapValidationError, MapValidator } from './map/MapValidator';
import { PathResult } from './types';

// proceses map and returns collected letters
export class PathFinder {
  static processMap(input: string[][]): PathResult {
    // parse map grid
    const grid = MapParser.parse(input);
    // console.log(grid);

    // validate map grid
    try {
      MapValidator.validate(grid);
    } catch (error) {
      if (error instanceof MapValidationError) {
        throw error;
      }
      throw new Error(`Validation failed: ${error}`);
    }

    return {
      letters: '',
      path: '',
    };
  }
}
