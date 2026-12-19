//printed claim cards for the FactTrace condition (Drive: 02 Study design / FactTrace claim cards, print A4).
//Each card has the claim text on the front and its number on the back, so the number is never scanned.
//The trial start screen shows only the card number in FactTrace trials, so the participant first meets the
//claim on paper and captures it with the camera, as in the handbook topic ("capture printed claims").
//The numbers follow the order of the printed sheet: do not change them once cards are printed.
//Since the cut to 12 claims (19 Dec 2026) cards 4, 6, 12 and 16 are not used; the other numbers stay the same.
export const CLAIM_CARD_NUMBERS: Readonly<Record<string, number>> = {
  claim_01: 1, //practice: sunlight
  claim_19: 2, //practice: spiders
  claim_11: 3, //set A
  claim_24: 4, //not used since the cut to 12 claims (19 Dec 2026)
  claim_39: 5,
  claim_03: 6, //not used since the cut to 12 claims (19 Dec 2026)
  claim_33: 7,
  claim_31: 8,
  claim_09: 9,
  claim_16: 10, //set B
  claim_25: 11,
  claim_38: 12, //not used since the cut to 12 claims (19 Dec 2026)
  claim_15: 13,
  claim_32: 14,
  claim_51: 15,
  claim_05: 16, //not used since the cut to 12 claims (19 Dec 2026)
};

//card number for a study claim, or null if the claim has no printed card
export function cardNumberFor(claimId: string): number | null {
  return CLAIM_CARD_NUMBERS[claimId] ?? null;
}
