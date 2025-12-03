import { MapGrid } from './types';

// converts string array to map grid
// maps are stored as arrays of strings for readability
function stringArrayToMap(lines: string[]): MapGrid {
  return lines.map((line) => line.split(''));
}

export const exampleMaps: MapGrid[] = [
  // 1. Basic example
  stringArrayToMap([
    '  @---A---+',
    '          |',
    '  x-B-+   C',
    '      |   |',
    '      +---+',
  ]),

  // 2. Go straight through intersections
  stringArrayToMap([
    '  @',
    '  | +-C--+',
    '  A |    |',
    '  +---B--+',
    '    |      x',
    '    |      |',
    '    +---D--+',
  ]),

  // 3. Letters may be found on turns
  stringArrayToMap([
    '  @---A---+',
    '          |',
    '  x-B-+   |',
    '      |   |',
    '      +---C',
  ]),

  // 4. Do not collect a letter from the same location twice
  stringArrayToMap([
    '     +-O-N-+',
    '     |     |',
    '     |   +-I-+',
    ' @-G-O-+ | | |',
    '     | | +-+ E',
    '     +-+     S',
    '             |',
    '             x',
  ]),

  // 5. Keep direction, even in a compact space
  stringArrayToMap([
    ' +-L-+',
    ' |  +A-+',
    '@B+ ++ H',
    ' ++    x',
  ]),

  // 6. Ignore stuff after end of path
  stringArrayToMap([
    '  @-A--+', 
    '       |', 
    '       +-B--x-C--D',
  ]),

  // 7. Missing start character (INVALID)
  stringArrayToMap([
    '     -A---+',
    '          |',
    '  x-B-+   C',
    '      |   |',
    '      +---+',
  ]),

  // 8. Missing end character (INVALID)
  stringArrayToMap([
    '   @--A---+',
    '          |',
    '    B-+   C',
    '      |   |',
    '      +---+',
  ]),

  // 9. Multiple starts (INVALID)
  stringArrayToMap([
    '   @--A-@-+',
    '          |',
    '  x-B-+   C',
    '      |   |',
    '      +---+',
  ]),

  // 10. Fork in path (INVALID) - + has 3 connections
  stringArrayToMap([
    '   @--A---+',
    '          |',
    '          +-B-x',
    '          |',
    '          C',
  ]),

  // 11. Broken path (INVALID)
  stringArrayToMap([
    '   @--A-+', 
    '        |', 
    '         ', 
    '        B-x',
  ]),

  // 12. Multiple starting paths (INVALID) - @ has 2 connections (up and right)
  stringArrayToMap([
    '     A', 
    '     |', 
    '  @--+--B-x',
  ]),

  // 13. Fake turn (INVALID)
  stringArrayToMap([
    '  @-A-+-B-x',
  ]),
];
