// Example content for the layout kinds' own examples: a few cards, so the gaps, columns and
// areas are visible on the developer screens. Not exported from the library.
import { Card } from "./card";

export const sampleCards = (names: readonly string[]) =>
  names.map((name) => <Card key={name}>{name}</Card>);
