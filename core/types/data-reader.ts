import { Identified } from "./identified";

export type LocalizedLabel = Record<string, string>;

export interface DataReader {
    read(): Promise<Identified[]>;
    columns(): string[];
    columnLabels(): LocalizedLabel[];
}