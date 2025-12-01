import { MapGrid } from "../types";

export class MapParser {
    static parse(input: string[][]): MapGrid {
        return input.map(row => [...row]);
    }
}