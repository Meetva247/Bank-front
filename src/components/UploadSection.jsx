import { useState, useCallback, useRef } from 'react';
import {
  CloudUpload, FileText, CheckCircle, AlertCircle,
  X, Download, TrendingUp, TrendingDown, Wallet,
  BarChart3, RefreshCw, ArrowUpDown, Eye
} from 'lucide-react';
import { api } from '../services/api';

/* ─── Helpers ─────────────────────────────────────────────── */
const fmt = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n ?? 0);

const fmtSize = (b) =>
  b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(1) + ' MB';

/* ─── Summary Cards ───────────────────────────────────────── */
const SummaryCards = ({ summary }) => {
  const cards = [
    {
      label: 'Total Credits',
      value: fmt(summary.total_income),
      icon: TrendingUp,
      color: 'emerald',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
    },
    {
      label: 'Total Debits',
      value: fmt(summary.total_expense),
      icon: TrendingDown,
      color: 'red',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      text: 'text-red-400',
    },
    {
      label: 'Net Savings',
      value: fmt(summary.net_savings),
      icon: Wallet,
      color: summary.net_savings >= 0 ? 'indigo' : 'orange',
      bg: summary.net_savings >= 0 ? 'bg-indigo-500/10' : 'bg-orange-500/10',
      border: summary.net_savings >= 0 ? 'border-indigo-500/20' : 'border-orange-500/20',
      text: summary.net_savings >= 0 ? 'text-indigo-300' : 'text-orange-300',
    },
    {
      label: 'Transactions',
      value: summary.count,
      icon: BarChart3,
      color: 'purple',
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      text: 'text-purple-300',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
      {cards.map(({ label, value, icon: Icon, bg, border, text }) => (
        <div key={label} className={`glass-card rounded-2xl p-4 flex flex-col gap-3 ${border} border`}>
          <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
            <Icon className={`w-4 h-4 ${text}`} />
          </div>
          <div>
            <p className="text-slate-500 text-xs font-medium">{label}</p>
            <p className={`text-lg font-bold ${text} mt-0.5`}>{value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ─── Transaction Table ───────────────────────────────────── */
const TransactionTable = ({ headers, transactions }) => {
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 15;

  // Amount / credit / debit column detection
  const debitKw = ['debit', 'withdrawal', 'withdrawals', 'dr', 'payment'];
  const creditKw = ['credit', 'deposit', 'deposits', 'cr', 'receipt'];
  const amtKw = ['debit', 'credit', 'balance', 'withdrawal', 'deposit', 'amount'];
  const isAmt = (h) => amtKw.some((k) => h.toLowerCase().includes(k));
  const isDebit = (h) => debitKw.some((k) => h.toLowerCase().includes(k));
  const isCredit = (h) => creditKw.some((k) => h.toLowerCase().includes(k));

  // Filtered + sorted rows
  const filtered = transactions.filter((tx) =>
    headers.some((h) => String(tx[h] ?? '').toLowerCase().includes(search.toLowerCase()))
  );

  const sorted = sortCol
    ? [...filtered].sort((a, b) => {
        const va = parseFloat(String(a[sortCol]).replace(/[^0-9.-]/g, '')) || String(a[sortCol] ?? '');
        const vb = parseFloat(String(b[sortCol]).replace(/[^0-9.-]/g, '')) || String(b[sortCol] ?? '');
        if (va < vb) return sortDir === 'asc' ? -1 : 1;
        if (va > vb) return sortDir === 'asc' ? 1 : -1;
        return 0;
      })
    : filtered;

  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const rows = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortCol(col); setSortDir('asc'); }
    setPage(1);
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Table toolbar */}
      <div className="px-5 py-4 border-b border-white/5 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
          </div>
          <span className="text-slate-400 text-sm font-medium flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> {filtered.length} transactions
          </span>
        </div>
        <input
          type="text"
          placeholder="Search transactions..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 w-48 sm:w-64 transition-all"
        />
      </div>

      {/* Scrollable table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {headers.map((h) => (
                <th
                  key={h}
                  onClick={() => handleSort(h)}
                  className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap cursor-pointer hover:text-indigo-400 transition-colors select-none"
                >
                  <div className="flex items-center gap-1">
                    {h}
                    <ArrowUpDown className={`w-3 h-3 ${sortCol === h ? 'text-indigo-400' : 'opacity-30'}`} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="text-center py-12 text-slate-600 text-sm">
                  No matching transactions found.
                </td>
              </tr>
            ) : (
              rows.map((tx, i) => (
                <tr
                  key={i}
                  className="table-row-hover border-b border-white/[0.03] transition-colors duration-100"
                >
                  {headers.map((h) => {
                    const val = tx[h];
                    const hasVal = val !== null && val !== undefined && val !== '';
                    return (
                      <td key={h} className="px-4 py-3.5 whitespace-nowrap">
                        {isDebit(h) && hasVal ? (
                          <div className="flex items-center gap-1.5">
                            <TrendingDown className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                            <span className="text-red-400 font-semibold">₹{val}</span>
                          </div>
                        ) : isCredit(h) && hasVal ? (
                          <div className="flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                            <span className="text-green-400 font-semibold">₹{val}</span>
                          </div>
                        ) : isAmt(h) && hasVal ? (
                          <span className="text-slate-200 font-medium">₹{val}</span>
                        ) : (
                          <span className={hasVal ? 'text-slate-300' : 'text-slate-700'}>
                            {hasVal ? String(val) : '—'}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between gap-3">
          <span className="text-slate-600 text-xs">
            Page {page} of {totalPages} ({sorted.length} total)
          </span>
          <div className="flex gap-1.5">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-400 border border-white/10 hover:border-indigo-500/30 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              ← Prev
            </button>
            {[...Array(Math.min(5, totalPages))].map((_, idx) => {
              const pg = Math.max(1, Math.min(page - 2, totalPages - 4)) + idx;
              return pg <= totalPages ? (
                <button
                  key={pg}
                  onClick={() => setPage(pg)}
                  className={`w-8 h-8 rounded-lg text-xs transition-all ${
                    pg === page
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-500 border border-white/5 hover:border-indigo-500/20 hover:text-white'
                  }`}
                >
                  {pg}
                </button>
              ) : null;
            })}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-400 border border-white/10 hover:border-indigo-500/30 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Drop Zone ───────────────────────────────────────────── */
const DropZone = ({ onFile }) => {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type === 'application/pdf') onFile(file);
    },
    [onFile]
  );

  return (
    <div
      className={`drop-zone rounded-3xl p-12 sm:p-20 cursor-pointer relative overflow-hidden group transition-all duration-300 ${dragging ? 'active' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <div className="shimmer absolute inset-0 pointer-events-none" />
      <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => e.target.files[0] && onFile(e.target.files[0])} />

      <div className="flex flex-col items-center gap-6 text-center relative z-10">
        <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 pulse-ring">
          <CloudUpload className="w-11 h-11 text-indigo-400" />
        </div>
        <div>
          <p className="text-2xl font-bold text-white mb-2">Upload Statement PDF</p>
          <p className="text-slate-400 text-sm">Drag &amp; drop your bank statement, or <span className="text-indigo-400 underline underline-offset-2">click to browse</span></p>
          <p className="text-slate-600 text-xs mt-2">Supports digital &amp; scanned PDFs · All major Indian banks · Max 50MB</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-600">
          {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', '+90 more'].map((b) => (
            <span key={b} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/5">{b}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── Processing State ────────────────────────────────────── */
const Processing = ({ file, progress }) => (
  <div className="drop-zone rounded-3xl p-12 sm:p-16 flex flex-col items-center gap-6 text-center">
    <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
    <div>
      <p className="text-xl font-bold text-white mb-1">Processing Your Statement…</p>
      <p className="text-slate-400 text-sm">Extracting columns, parsing rows, building Excel…</p>
    </div>
    <div className="w-full max-w-sm">
      <div className="flex justify-between text-xs text-slate-500 mb-2">
        <span className="truncate max-w-[200px]">{file.name}</span>
        <span>{progress}%</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${Math.max(5, progress)}%` }}
        />
      </div>
    </div>
  </div>
);

/* ─── Main Upload Section ─────────────────────────────────── */
const UploadSection = () => {
  const [state, setState] = useState('idle'); // idle | processing | done | error
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);   // { session_id, headers, transactions, summary }
  const [errorMsg, setErrorMsg] = useState('');

  const reset = () => {
    setState('idle');
    setFile(null);
    setProgress(0);
    setResult(null);
    setErrorMsg('');
  };

  const handleFile = async (f) => {
    setFile(f);
    setState('processing');
    setProgress(0);
    setErrorMsg('');

    try {
      const data = await api.uploadStatement(f, (pct) => setProgress(pct));
      setResult(data);
      setState('done');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
      setState('error');
    }
  };

  return (
    <section id="upload" className="relative py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
            <CloudUpload className="w-3.5 h-3.5" />
            PDF → Excel Converter
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            Upload &amp; Convert <span className="gradient-text">Instantly</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Drop your bank statement PDF and get a perfectly formatted, downloadable Excel file in seconds.
          </p>
        </div>

        {/* ── IDLE ── */}
        {state === 'idle' && <DropZone onFile={handleFile} />}

        {/* ── PROCESSING ── */}
        {state === 'processing' && <Processing file={file} progress={progress} />}

        {/* ── ERROR ── */}
        {state === 'error' && (
          <div className="drop-zone rounded-3xl p-10 flex flex-col items-center gap-6 text-center">
            <div className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <AlertCircle className="w-10 h-10 text-red-400" />
            </div>
            <div>
              <p className="text-xl font-bold text-white mb-2">Conversion Failed</p>
              <p className="text-red-400 text-sm max-w-md">{errorMsg}</p>
            </div>
            <button
              onClick={reset}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white border border-white/10 hover:border-indigo-500/30 hover:bg-white/5 transition-all"
            >
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        )}

        {/* ── DONE ── */}
        {state === 'done' && result && (
          <div className="flex flex-col gap-6">
            {/* Success bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">Conversion Successful!</p>
                  <p className="text-emerald-400 text-xs flex items-center gap-1.5 mt-0.5">
                    <FileText className="w-3 h-3" />
                    {file?.name} · {fmtSize(file?.size ?? 0)} · {result.summary.count} transactions found
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={api.getDownloadUrl(result.session_id)}
                  download="bank_statement.xlsx"
                  className="btn-primary relative z-10 flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"
                >
                  <Download className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">Download Excel</span>
                </a>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-slate-400 border border-white/10 hover:border-indigo-500/30 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" /> New File
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            <SummaryCards summary={result.summary} />

            {/* Transaction Table */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-bold text-base flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-400" />
                  Transaction Preview
                  <span className="badge-info px-2.5 py-1 rounded-lg text-xs ml-1">
                    {result.headers.length} columns auto-detected
                  </span>
                </h3>
              </div>
              <TransactionTable headers={result.headers} transactions={result.transactions} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default UploadSection;
