import { MapParser } from '../../map/MapParser';
import { MapValidationError, MapValidator } from '../../map/MapValidator';

describe('MapValidator', () => {
  describe('validateCharacters', () => {
    test('should accept valid characters', () => {
      const grid = MapParser.parse([['@', '-', 'A', '+', '|', 'x', ' ']]);
      expect(() => MapValidator.validate(grid)).not.toThrow();
    });

    test('should reject invalid characters', () => {
      const grid = MapParser.parse([
        ['@', '-', 'a', '+'], // lowercase 'a' is invalid
      ]);
      expect(() => MapValidator.validate(grid)).toThrow(MapValidationError);
      expect(() => MapValidator.validate(grid)).toThrow('Invalid character');
    });
  });

  describe('validateStartExists', () => {
    test('should throw if start is missing', () => {
      const grid = MapParser.parse([
        ['-', '-', 'A', '+'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-'],
      ]);
      expect(() => MapValidator.validate(grid)).toThrow(MapValidationError);
      expect(() => MapValidator.validate(grid)).toThrow(
        'Start positions (@) not found'
      );
    });
  });

  describe('validateEndExists', () => {
    test('should throw if end is missing', () => {
      const grid = MapParser.parse([
        ['@', '-', 'A', '+'],
        ['|', ' ', ' ', ' '],
        ['B', '-', 'C', '-'],
      ]);
      expect(() => MapValidator.validate(grid)).toThrow(MapValidationError);
      expect(() => MapValidator.validate(grid)).toThrow(
        'End positions (x) not found'
      );
    });
  });

  describe('validateSingleStart', () => {
    test('should throw if multiple starts exist', () => {
      const grid = MapParser.parse([
        ['@', '-', 'A', '@', '+'],
        ['|', ' ', ' ', ' ', ' '],
        ['x', '-', 'B', '-', 'C'],
      ]);
      expect(() => MapValidator.validate(grid)).toThrow(MapValidationError);
      expect(() => MapValidator.validate(grid)).toThrow(
        'Multiple start characters found'
      );
    });
  });

  describe('validateSingleEnd', () => {
    test('should throw if multiple ends exist', () => {
      const grid = MapParser.parse([
        ['@', '-', 'A', '+'],
        ['|', ' ', ' ', ' '],
        ['x', '-', 'B', '-', 'x'],
      ]);
      expect(() => MapValidator.validate(grid)).toThrow(MapValidationError);
      expect(() => MapValidator.validate(grid)).toThrow(
        'Multiple end characters found'
      );
    });
  });
});
