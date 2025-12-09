import { exampleMaps } from '../examples';
import { MapValidationError } from '../map/MapValidator';
import { PathFinder } from '../PathFinder';

describe('PathFinder - Acceptance Tests', () => {
  describe('Valid maps', () => {
    test('Basic example', () => {
      const result = PathFinder.processMap(exampleMaps[0]);
      expect(result.letters).toBe('ACB');
      expect(result.path).toBe('@---A---+|C|+---+|+-B-x');
    });

    // test('Go straight through intersections', () => {
    //   const result = PathFinder.processMap(exampleMaps[1]);
    //   expect(result.letters).toBe('ABCD');
    //   expect(result.path).toBe('@|A+---B--+|+--C-+|-||+---D--+|x');
    // });

    test('Letters may be found on turns', () => {
      const result = PathFinder.processMap(exampleMaps[2]);
      expect(result.letters).toBe('ACB');
      expect(result.path).toBe('@---A---+|||C---+|+-B-x');
    });

    test('Do not collect a letter from the same location twice', () => {
      const result = PathFinder.processMap(exampleMaps[3]);
      expect(result.letters).toBe('GOONIES');
      expect(result.path).toBe('@-G-O-+|+-+|O||+-O-N-+|I|+-+|+-I-+|ES|x');
    });

    test('Keep direction, even in a compact space', () => {
      const result = PathFinder.processMap(exampleMaps[4]);
      expect(result.letters).toBe('BLAH');
      expect(result.path).toBe('@B+++B|+-L-+A+++A-+Hx');
    });

    test('Ignore stuff after end of path', () => {
      const result = PathFinder.processMap(exampleMaps[5]);
      expect(result.letters).toBe('AB');
      expect(result.path).toBe('@-A--+|+-B--x');
    });
  });

  describe('Invalid maps', () => {
    test('Missing start character', () => {
      expect(() => PathFinder.processMap(exampleMaps[6])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[6])).toThrow(
        'Start positions (@) not found'
      );
    });
    test('Missing end character', () => {
      expect(() => PathFinder.processMap(exampleMaps[7])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[7])).toThrow(
        'End positions (x) not found'
      );
    });
    test('Multiple starts', () => {
      expect(() => PathFinder.processMap(exampleMaps[8])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[8])).toThrow(
        'Multiple start characters found'
      );
    });
    test('Fork in path', () => {
      expect(() => PathFinder.processMap(exampleMaps[9])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[9])).toThrow(
        'Fork in path detected'
      );
    });
    test('Broken path', () => {
      expect(() => PathFinder.processMap(exampleMaps[10])).toThrow();
    });
    test('Fork in path detected', () => {
      expect(() => PathFinder.processMap(exampleMaps[11])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[11])).toThrow(
        'Fork in path detected'
      );
    });
    test('Fake turn', () => {
      expect(() => PathFinder.processMap(exampleMaps[12])).toThrow(
        MapValidationError
      );
      expect(() => PathFinder.processMap(exampleMaps[12])).toThrow('Fake turn');
    });
  });
});
