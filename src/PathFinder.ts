import { FollowPath } from './map/FollowPath';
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

    // Find start position
    const startPositions = MapParser.findStartPositions(grid);
    if (startPositions.length === 0) {
      throw new MapValidationError('Start positions (@) not found');
    }
    if (startPositions.length > 1) {
      throw new MapValidationError('Multiple start characters found');
    }
    const startPosition = startPositions[0];

    // console.log('startPosition', startPosition);

    // Follow the path
    const pathFinder = new FollowPath(grid, startPosition);
    const pathResult = pathFinder.findPath();

    // console.log(pathResult);
    return {
      letters: pathResult.letters,
      path: pathResult.path,
    };
  }
}
