import { MapParser } from '../../map/MapParser';

describe('MapParser', () => {
  describe('parse', () => {
    test('should parse a 2D array correctly', () => {
      const input = [
        ['@', '-', '-', '-'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
      ];
      const result = MapParser.parse(input);
      expect(result).toEqual(input);
      expect(result).not.toBe(input); // Should be a copy
    });

    test('should handle jagged matrices', () => {
      const input = [['@', '-', '-'], ['|'], ['x', '-', 'B', '-', 'C']];
      const result = MapParser.parse(input);
      expect(result[0].length).toBe(3);
      expect(result[1].length).toBe(1);
      expect(result[2].length).toBe(5);
    });
  });

  describe('findStartPosition', () => {
    test('should find start position', () => {
      const grid = [
        [' ', ' ', '@', '-', '-'],
        [' ', ' ', '|', ' ', ' '],
        [' ', ' ', 'x', '-', 'B'],
      ];
      const result = MapParser.findStartPositions(grid)[0];
      expect(result).toEqual({ row: 0, col: 2 });
    });

    test('should return [] if no start found', () => {
      const grid = [
        [' ', '-', '-'],
        ['|', ' ', ' '],
        ['x', '-', 'B'],
      ];
      const result = MapParser.findStartPositions(grid);
      expect(result).toEqual([]);
    });
  });

  describe('findEndPositions', () => {
    test('should find all end positions', () => {
      const grid = [
        ['@', '-', '-'],
        ['|', ' ', ' '],
        ['x', '-', 'B', '-', 'x'],
      ];
      const result = MapParser.findEndPositions(grid);
      expect(result).toEqual([
        { row: 2, col: 0 },
        { row: 2, col: 4 },
      ]);
    });

    test('should return empty array if no end found', () => {
      const grid = [
        ['@', '-', '-'],
        ['|', ' ', ' '],
        ['B', '-', 'C'],
      ];
      const result = MapParser.findEndPositions(grid);
      expect(result).toEqual([]);
    });
  });

  describe('getCharacterAt', () => {
    test('should get character at valid position', () => {
      const grid = [
        ['@', '-', 'A'],
        ['|', ' ', ' '],
        ['x', '-', 'B'],
      ];
      expect(MapParser.getCharacterAt(grid, { row: 0, col: 2 })).toBe('A');
      expect(MapParser.getCharacterAt(grid, { row: 2, col: 0 })).toBe('x');
    });

    test('should return empty string for out of bounds', () => {
      const grid = [
        ['@', '-', 'A'],
        ['|', ' ', ' '],
      ];
      expect(MapParser.getCharacterAt(grid, { row: -1, col: 0 })).toBe('');
      expect(MapParser.getCharacterAt(grid, { row: 0, col: -1 })).toBe('');
      expect(MapParser.getCharacterAt(grid, { row: 10, col: 0 })).toBe('');
      expect(MapParser.getCharacterAt(grid, { row: 0, col: 10 })).toBe('');
    });

    test('should handle jagged matrices', () => {
      const grid = [['@', '-'], ['|'], ['x', '-', 'B', '-', 'C']];
      expect(MapParser.getCharacterAt(grid, { row: 1, col: 5 })).toBe('');
      expect(MapParser.getCharacterAt(grid, { row: 2, col: 4 })).toBe('C');
    });
  });
});
