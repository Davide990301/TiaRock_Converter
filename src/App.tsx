import { useState } from 'react';
import { Upload, FileText, Download, AlertCircle, CheckCircle2, ArrowRight, ArrowLeftRight, BookOpen, Terminal, Copy } from 'lucide-react';
import { convertTiaToRockwell, convertRockwellToTia } from './utils/converter';
import RulesPage from './RulesPage';

type ConversionDirection = 'tiaToRockwell' | 'rockwellToTia';

interface FileUpload {
  file: File;
  name: string;
}

type View = 'converter' | 'rules';

function App() {
  const [view, setView] = useState<View>('converter');
  const [direction, setDirection] = useState<ConversionDirection>('tiaToRockwell');
  const [sourceFile, setSourceFile] = useState<FileUpload | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorConsole, setErrorConsole] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSourceFile({ file, name: file.name });
      setError(null);
      setErrorConsole(null);
      setSuccess(false);
    }
  };

  const toggleDirection = () => {
    setDirection(prev => prev === 'tiaToRockwell' ? 'rockwellToTia' : 'tiaToRockwell');
    setSourceFile(null);
    setError(null);
    setErrorConsole(null);
    setSuccess(false);
  };

  const handleConvert = async () => {
    if (!sourceFile) {
      const msg = 'Carica il file prima di procedere';
      setError(msg);
      setErrorConsole(`[${new Date().toLocaleTimeString('it-IT')}] Validazione\n\nMessaggio:\n${msg}`);
      return;
    }

    setIsConverting(true);
    setError(null);
    setErrorConsole(null);
    setSuccess(false);

    try {
      const sourceContent = await sourceFile.file.text();

      let convertedContent: string;
      let filename: string;

      if (direction === 'tiaToRockwell') {
        convertedContent = await convertTiaToRockwell(sourceContent, '');
        filename = `rockwell_converted_${Date.now()}.L5X`;
      } else {
        convertedContent = await convertRockwellToTia(sourceContent, '');
        filename = `tia_converted_${Date.now()}.xml`;
      }

      const blob = new Blob([convertedContent], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setSuccess(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Errore durante la conversione';
      setError(message);
      const consoleLines: string[] = [
        `[${new Date().toLocaleTimeString('it-IT')}] Errore di conversione`,
        '',
        'Messaggio:',
        message,
      ];
      if (err instanceof Error) {
        if (err.name) consoleLines.push('', `Tipo: ${err.name}`);
        if (err.stack) consoleLines.push('', 'Stack trace:', err.stack);
        if (err.cause !== undefined) consoleLines.push('', 'Causa:', String(err.cause));
      } else {
        consoleLines.push('', 'Dettaglio:', String(err));
      }
      setErrorConsole(consoleLines.join('\n'));
    } finally {
      setIsConverting(false);
    }
  };

  const handleReset = () => {
    setSourceFile(null);
    setError(null);
    setErrorConsole(null);
    setSuccess(false);
  };

  const copyConsoleToClipboard = () => {
    if (errorConsole) {
      navigator.clipboard.writeText(errorConsole);
    }
  };

  const isTiaToRockwell = direction === 'tiaToRockwell';
  const sourceLabel = isTiaToRockwell ? 'File TIA Portal (XML)' : 'File Rockwell L5X';
  const sourceAccept = isTiaToRockwell ? '.xml' : '.L5X,.l5x';
  const sourceIcon = isTiaToRockwell ? 'text-blue-600' : 'text-red-600';
  const targetIcon = isTiaToRockwell ? 'text-red-600' : 'text-blue-600';
  const title = isTiaToRockwell ? 'TIA Portal → Rockwell' : 'Rockwell → TIA Portal';
  const description = isTiaToRockwell
    ? 'Converti i tuoi progetti da Siemens TIA Portal a Rockwell Automation'
    : 'Converti i tuoi progetti da Rockwell Automation a Siemens TIA Portal';

  if (view === 'rules') {
    return <RulesPage onBack={() => setView('converter')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <header className="text-center mb-12 relative">
            <button
              type="button"
              onClick={() => setView('rules')}
              className="absolute top-0 right-0 inline-flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium"
              title="Vedi regole di conversione"
            >
              <BookOpen className="w-5 h-5" />
              Regole di conversione
            </button>
            <div className="flex items-center justify-center gap-3 mb-4">
              <FileText className={`w-10 h-10 ${sourceIcon}`} />
              <ArrowRight className="w-8 h-8 text-slate-400" />
              <FileText className={`w-10 h-10 ${targetIcon}`} />
            </div>
            <h1 className="text-4xl font-bold text-slate-800 mb-2">
              Convertitore {title}
            </h1>
            <p className="text-slate-600 mb-4">
              {description}
            </p>
            <button
              onClick={toggleDirection}
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-lg transition-colors"
            >
              <ArrowLeftRight className="w-5 h-5" />
              Inverti Direzione
            </button>
          </header>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                {sourceLabel}
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept={sourceAccept}
                  onChange={handleFileUpload}
                  className="hidden"
                  id="source-file"
                />
                <label
                  htmlFor="source-file"
                  className="flex items-center justify-center gap-3 p-6 border-2 border-dashed border-slate-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group"
                >
                  {sourceFile ? (
                    <>
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                      <span className="text-sm font-medium text-slate-700 truncate max-w-[200px]">
                        {sourceFile.name}
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-6 h-6 text-slate-400 group-hover:text-blue-600 transition-colors" />
                      <span className="text-sm text-slate-600 group-hover:text-blue-600 transition-colors">
                        Carica file sorgente
                      </span>
                    </>
                  )}
                </label>
              </div>
            </div>

            {error && (
              <>
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                {errorConsole && (
                  <div className="mb-6 rounded-xl border border-red-200 bg-slate-900 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-2 bg-slate-800 border-b border-slate-700">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-300">
                        <Terminal className="w-4 h-4 text-red-400" />
                        Console errore
                      </span>
                      <button
                        type="button"
                        onClick={copyConsoleToClipboard}
                        className="flex items-center gap-1.5 px-2 py-1 text-xs text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copia
                      </button>
                    </div>
                    <pre className="p-4 text-xs text-slate-300 font-mono whitespace-pre-wrap break-words max-h-48 overflow-auto">
                      {errorConsole}
                    </pre>
                  </div>
                )}
              </>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-800">
                  Conversione completata! Il file è stato scaricato automaticamente.
                </p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                onClick={handleConvert}
                disabled={!sourceFile || isConverting}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                {isConverting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Conversione in corso...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Converti e Scarica
                  </>
                )}
              </button>

              <button
                onClick={handleReset}
                disabled={isConverting}
                className="px-6 py-4 border-2 border-slate-300 hover:border-slate-400 text-slate-700 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
            <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              Istruzioni
            </h3>
            {isTiaToRockwell ? (
              <ul className="text-sm text-slate-700 space-y-2">
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">1.</span>
                  <span>Carica il file XML esportato da TIA Portal contenente il progetto PLC</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">2.</span>
                  <span>Clicca su "Converti e Scarica" per generare il file L5X per Rockwell Studio 5000</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 font-bold">3.</span>
                  <span>Importa il file L5X generato in Rockwell Studio 5000 / RSLogix 5000</span>
                </li>
              </ul>
            ) : (
              <ul className="text-sm text-slate-700 space-y-2">
                <li className="flex gap-2">
                  <span className="text-red-600 font-bold">1.</span>
                  <span>Carica il file L5X esportato da Rockwell Studio 5000 contenente il progetto PLC</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-red-600 font-bold">2.</span>
                  <span>Clicca su "Converti e Scarica" per generare il file XML per TIA Portal</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-red-600 font-bold">3.</span>
                  <span>Importa il file XML generato in Siemens TIA Portal</span>
                </li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
