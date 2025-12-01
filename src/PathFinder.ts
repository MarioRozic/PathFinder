import { MapParser } from "./map/MapParser";
import { PathResult } from "./types";

// proceses map and returns collected letters
export class PathFinder {

    static processMap(input: string[][]): PathResult {

        const grid = MapParser.parse(input);
        console.log(grid);

        return {
            letters: '',
            path: ''
        }

    }

}