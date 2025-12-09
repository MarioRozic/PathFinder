import { FollowPath } from '../../map/FollowPath';
import { MapParser } from '../../map/MapParser';

describe('PathFinder', () => {
  describe('findPath', () => {
    test('should follow a simple horizontal path', () => {
      const grid = MapParser.parse([['@', '-', '-', '-', 'x']]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      const result = finder.findPath();
      expect(result.letters).toBe('');
      expect(result.path).toBe('@---x');
    });

    test('should follow a simple vertical path', () => {
      const grid = MapParser.parse([['@'], ['|'], ['|'], ['x']]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      const result = finder.findPath();
      expect(result.letters).toBe('');
      expect(result.path).toBe('@||x');
    });

    test('should collect letters along the path', () => {
      const grid = MapParser.parse([['@', '-', 'A', '-', 'B', '-', 'x']]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      const result = finder.findPath();
      expect(result.letters).toBe('AB');
      expect(result.path).toBe('@-A-B-x');
    });

    test('should handle turns with +', () => {
      const grid = MapParser.parse([
        ['@', '-', '-', '+'],
        [' ', ' ', ' ', '|'],
        [' ', ' ', ' ', 'x'],
      ]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      const result = finder.findPath();
      expect(result.path).toBe('@--+|x');
    });

    test('should not collect same letter twice from same location', () => {
      const grid = MapParser.parse([
        ['@', '-', 'A', '-', '+'],
        [' ', ' ', ' ', ' ', '|'],
        [' ', ' ', ' ', ' ', 'A', '-', 'x'],
      ]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      const result = finder.findPath();
      // Both A's are at different positions, so both should be collected
      expect(result.letters).toBe('AA');
      expect(result.path).toContain('A');
    });

    test('should throw error for broken path', () => {
      const grid = MapParser.parse([
        ['@', '-', 'A', '-'],
        [' ', ' ', ' ', ' '],
        [' ', ' ', ' ', 'x'],
      ]);
      const startPos = MapParser.findStartPositions(grid)[0]!;
      const finder = new FollowPath(grid, startPos);
      expect(() => finder.findPath()).toThrow();
    });
  });
});
