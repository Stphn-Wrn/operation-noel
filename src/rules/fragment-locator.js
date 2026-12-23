import { FRAGMENTS, FRAGMENT_SIGNALS } from "../data/scenario.js";

// La balise NOËL-9000 : où sont les fragments qui manquent encore. Pur.
export function remainingSignals(fragments) {
  return FRAGMENTS.filter((fragment) => !fragments?.[fragment]).map((fragment) => ({ fragment, text: FRAGMENT_SIGNALS[fragment] }));
}
