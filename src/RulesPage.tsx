import {
  TIA_TO_ROCKWELL_TAG_NAMES,
  ROCKWELL_TO_TIA_TAG_NAMES,
  TIA_TO_ROCKWELL_DESCRIPTIONS,
} from './utils/conversionRules';
import { BookOpen, ArrowRight, Tag, FileText, Type } from 'lucide-react';

const TIA_TO_ROCKWELL_TYPES = [
  { tia: 'Bool', rockwell: 'BOOL', radix: 'Decimal' },
  { tia: 'Int', rockwell: 'INT', radix: 'Decimal' },
  { tia: 'DInt', rockwell: 'DINT', radix: 'Decimal' },
  { tia: 'Real', rockwell: 'REAL', radix: 'Float' },
  { tia: 'Word', rockwell: 'INT', radix: 'Hex' },
  { tia: 'DWord', rockwell: 'DINT', radix: 'Hex' },
  { tia: 'String', rockwell: 'STRING', radix: 'ASCII' },
  { tia: 'Byte', rockwell: 'SINT', radix: 'Hex' },
  { tia: 'Time', rockwell: 'DINT', radix: 'Decimal' },
];

const ROCKWELL_TO_TIA_TYPES = [
  { rockwell: 'BOOL', tia: 'Bool' },
  { rockwell: 'BIT', tia: 'Bool' },
  { rockwell: 'INT', tia: 'Int' },
  { rockwell: 'DINT', tia: 'DInt' },
  { rockwell: 'REAL', tia: 'Real' },
  { rockwell: 'STRING', tia: 'String' },
  { rockwell: 'SINT', tia: 'Byte' },
  { rockwell: 'LINT', tia: 'LInt' },
];

interface RulesPageProps {
  onBack: () => void;
}

export default function RulesPage({ onBack }: RulesPageProps) {
  const tagEntries = Object.entries(TIA_TO_ROCKWELL_TAG_NAMES);
  const rockwellToTiaEntries = Object.entries(ROCKWELL_TO_TIA_TAG_NAMES);
  const descriptionEntries = Object.entries(TIA_TO_ROCKWELL_DESCRIPTIONS);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <BookOpen className="w-10 h-10 text-slate-600" />
              <div>
                <h1 className="text-2xl font-bold text-slate-800">
                  Regole di conversione applicate
                </h1>
                <p className="text-sm text-slate-600">
                  Mapping e convenzioni usate dal convertitore TIA Portal ↔ Rockwell L5X
                </p>
              </div>
            </div>
            <button
              onClick={onBack}
              className="px-5 py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-medium rounded-lg transition-colors"
            >
              ← Torna al convertitore
            </button>
          </header>

          <div className="space-y-8">
            {/* Mapping tag TIA → Rockwell */}
            <section className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
                <Tag className="w-5 h-5 text-blue-600" />
                Nomi tag: TIA Portal → Rockwell
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Se il nome del tag ha una regola esplicita, viene sostituito; altrimenti resta pari pari com'è (nessuna modifica).
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Siemens TIA (origine)
                      </th>
                      <th className="w-10 text-slate-400" aria-hidden />
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Rockwell L5X (destinazione)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tagEntries.map(([tia, rockwell]) => (
                      <tr
                        key={tia}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4 font-mono text-blue-700">{tia}</td>
                        <td className="py-3 text-slate-400">
                          <ArrowRight className="w-4 h-4" />
                        </td>
                        <td className="py-3 px-4 font-mono text-red-700">{rockwell}</td>
                      </tr>
                    ))}
                    {tagEntries.length === 0 && (
                      <tr>
                        <td colSpan={3} className="py-6 px-4 text-center text-slate-500">
                          Nessuna regola esplicita (i nomi restano invariati).
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Mapping tag Rockwell → TIA */}
            <section className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
                <Tag className="w-5 h-5 text-red-600" />
                Nomi tag: Rockwell → TIA Portal
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Stesse regole in senso inverso (usate quando si converte da L5X a TIA).
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Rockwell L5X (origine)
                      </th>
                      <th className="w-10 text-slate-400" aria-hidden />
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Siemens TIA (destinazione)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rockwellToTiaEntries.map(([rockwell, tia]) => (
                      <tr
                        key={rockwell}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4 font-mono text-red-700">{rockwell}</td>
                        <td className="py-3 text-slate-400">
                          <ArrowRight className="w-4 h-4" />
                        </td>
                        <td className="py-3 px-4 font-mono text-blue-700">{tia}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Descrizioni L5X */}
            <section className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
                <FileText className="w-5 h-5 text-amber-600" />
                Descrizioni nei tag L5X (TIA → Rockwell)
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Per i tag con regola di nome, nel file L5X viene inserita questa descrizione nel campo <code className="bg-slate-100 px-1 rounded">Description</code>.
              </p>
              <ul className="space-y-3">
                {descriptionEntries.map(([tagName, desc]) => (
                  <li
                    key={tagName}
                    className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 py-2 border-b border-slate-100 last:border-0"
                  >
                    <span className="font-mono text-sm text-slate-700 shrink-0">
                      {tagName}
                    </span>
                    <span className="text-sm text-slate-600">→</span>
                    <span className="text-sm text-slate-600 italic">{desc}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Tipi dati TIA → Rockwell */}
            <section className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
                <Type className="w-5 h-5 text-emerald-600" />
                Tipi dati: TIA Portal → Rockwell
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        TIA (origine)
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Rockwell (destinazione)
                      </th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Radix
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {TIA_TO_ROCKWELL_TYPES.map(({ tia, rockwell, radix }) => (
                      <tr
                        key={tia}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4 font-mono text-blue-700">{tia}</td>
                        <td className="py-3 px-4 font-mono text-red-700">{rockwell}</td>
                        <td className="py-3 px-4 text-slate-600">{radix}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Tipi dati Rockwell → TIA */}
            <section className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
                <Type className="w-5 h-5 text-emerald-600" />
                Tipi dati: Rockwell → TIA Portal
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200">
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        Rockwell (origine)
                      </th>
                      <th className="w-10 text-slate-400" aria-hidden />
                      <th className="text-left py-3 px-4 font-semibold text-slate-700">
                        TIA (destinazione)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROCKWELL_TO_TIA_TYPES.map(({ rockwell, tia }) => (
                      <tr
                        key={rockwell}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4 font-mono text-red-700">{rockwell}</td>
                        <td className="py-3 text-slate-400">
                          <ArrowRight className="w-4 h-4" />
                        </td>
                        <td className="py-3 px-4 font-mono text-blue-700">{tia}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="bg-slate-100 rounded-xl p-4 text-sm text-slate-600">
              <p>
                Le regole sono definite in <code className="bg-slate-200 px-1 rounded">src/utils/conversionRules.ts</code>.
                Per aggiungere o modificare i mapping dei nomi tag, aggiorna lì le costanti e ricompila l&apos;app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
