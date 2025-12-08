import { PathFinder } from './PathFinder';
import { exampleMaps } from './examples';

PathFinder.processMap(exampleMaps[0]); // 1. Basic example
// PathFinder.processMap(exampleMaps[1]); // 2. Go straight through intersections
// PathFinder.processMap(exampleMaps[2]); // 3. Letters may be found on turns
// PathFinder.processMap(exampleMaps[3]); // 4. Do not collect a letter from the same location twice
// PathFinder.processMap(exampleMaps[4]); // 5. Keep direction, even in a compact space
// PathFinder.processMap(exampleMaps[5]); // 6. Ignore stuff after end of path
// PathFinder.processMap(exampleMaps[6]); // 7. Missing start character (INVALID)
// PathFinder.processMap(exampleMaps[7]); // 8. Missing end character (INVALID)
// PathFinder.processMap(exampleMaps[8]); // 9. Multiple starts (INVALID)
// PathFinder.processMap(exampleMaps[9]); // 10. Fork in path (INVALID)
// PathFinder.processMap(exampleMaps[10]); // 11. Broken path (INVALID)
// PathFinder.processMap(exampleMaps[11]); // 12. Multiple starting paths (INVALID)
// PathFinder.processMap(exampleMaps[12]); // 13. Fake turn (INVALID)
