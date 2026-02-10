# Regole di conversione TIA Portal ↔ Rockwell L5X

Regole bidirezionali ricavate dai file di riferimento:
- **TIA**: `EM02_CM01_Heads_Input_and_Position_Check.xml` (FC LAD)
- **Rockwell**: `EM02_CM01_Heads_Input_and_Position_Check_From_Siemens.L5X`

## 1. Mapping nomi tag

| Siemens TIA (origine) | Rockwell L5X (destinazione) |
|----------------------|-----------------------------|
| `M3010_PV`           | `Magnetic_Head_PV`           |
| `M3450_PV`           | `Tie_Sheet_Head_PV`         |
| `M3130_PV`           | `Traslation_Head_PV`       |
| `Loader_Tie_Sheet_And_Magnetic_Head` | invariato |

La conversione inversa (L5X → TIA) usa lo stesso mapping al contrario.

## 2. Descrizioni L5X per tag convertiti

- `M3010_PV` → *"Converted from Siemens M3010_PV - Magnetic Head Lifter"*
- `M3450_PV` → *"Converted from Siemens M3450_PV - Tie Sheet Lifter"*
- `M3130_PV` → *"Converted from Siemens M3130_PV - Traslation"*
- `Loader_Tie_Sheet_And_Magnetic_Head` → *"Inputs from Siemens Loader_Tie_Sheet_And_Magnetic_Head - Homing Done flags"*

## 3. Tipi dati

- **Rockwell BIT** → **TIA Bool** (nei member di struttura).
- Altri tipi: Bool, Int, DInt, Real, String, Byte (SINT), LInt; invariati tra i due ambienti.

## 4. Formato L5X in export

- **SoftwareRevision**: `33.01`
- **TargetName**: nome del blocco FC/FB se il file TIA è un blocco (altrimenti `ConvertedProject`).
- **Tag**: `Class="Standard"`, `Description` con testo da regole se applicabile.

## 5. Dove sono applicate le regole

- **Definizione**: `src/utils/conversionRules.ts` (mapping e funzioni di applicazione).
- **Uso in export**: `src/utils/converter.ts` (nome tag, descrizioni, tipo BIT→Bool, nome blocco e formato L5X).

Per aggiungere nuovi mapping, modificare `TIA_TO_ROCKWELL_TAG_NAMES` e `TIA_TO_ROCKWELL_DESCRIPTIONS` in `conversionRules.ts`.
