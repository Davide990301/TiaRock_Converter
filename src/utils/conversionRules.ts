/**
 * Regole di conversione bidirezionali TIA Portal ↔ Rockwell (L5X)
 * Derivate da: EM02_CM01_Heads_Input_and_Position_Check.xml ↔ EM02_CM01_Heads_Input_and_Position_Check_From_Siemens.L5X
 */

/** Mapping nomi tag: Siemens TIA → Rockwell (usato in export TIA → L5X) */
export const TIA_TO_ROCKWELL_TAG_NAMES: Record<string, string> = {
  M3010_PV: 'Magnetic_Head_PV',
  M3450_PV: 'Tie_Sheet_Head_PV',
  M3130_PV: 'Traslation_Head_PV',
  // Loader_Tie_Sheet_And_Magnetic_Head invariato
};

/** Mapping nomi tag: Rockwell → Siemens TIA (usato in export L5X → TIA) */
export const ROCKWELL_TO_TIA_TAG_NAMES: Record<string, string> = Object.fromEntries(
  Object.entries(TIA_TO_ROCKWELL_TAG_NAMES).map(([k, v]) => [v, k])
);

/** Descrizioni Rockwell per tag convertiti da TIA (per Description nel L5X) */
export const TIA_TO_ROCKWELL_DESCRIPTIONS: Record<string, string> = {
  M3010_PV: 'Converted from Siemens M3010_PV - Magnetic Head Lifter',
  M3450_PV: 'Converted from Siemens M3450_PV - Tie Sheet Lifter',
  M3130_PV: 'Converted from Siemens M3130_PV - Traslation',
  Loader_Tie_Sheet_And_Magnetic_Head: 'Inputs from Siemens Loader_Tie_Sheet_And_Magnetic_Head - Homing Done flags',
};

/** Tipi dati Rockwell aggiuntivi (es. BIT nei Member) */
export const ROCKWELL_EXTRA_TYPES = ['BIT'] as const;

/** Tipi TIA aggiuntivi per mapping bidirezionale */
export const TIA_EXTRA_TYPES = ['Void'] as const;

/**
 * Applica il mapping nome tag TIA → Rockwell.
 * Se non c'è regola esplicita, il nome resta pari pari com'è.
 */
export function applyTiaToRockwellTagName(tiaName: string): string {
  const mapped = TIA_TO_ROCKWELL_TAG_NAMES[tiaName];
  if (mapped) return mapped;
  return tiaName;
}

/**
 * Applica il mapping nome tag Rockwell → TIA.
 * Se non c'è regola esplicita, il nome resta pari pari com'è.
 */
export function applyRockwellToTiaTagName(rockwellName: string): string {
  const mapped = ROCKWELL_TO_TIA_TAG_NAMES[rockwellName];
  if (mapped) return mapped;
  return rockwellName;
}

/**
 * Restituisce la descrizione L5X per un tag TIA convertito (se definita).
 */
export function getRockwellDescriptionForTiaTag(tiaName: string): string | undefined {
  return TIA_TO_ROCKWELL_DESCRIPTIONS[tiaName];
}
