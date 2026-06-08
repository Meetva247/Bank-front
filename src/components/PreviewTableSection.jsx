import { useEffect, useRef, useState } from 'react';
import { Table2, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';

const sampleTransactions = [
  { date: '01 Jan 2025', description: 'UPI/HDFC0001234/AMAZON PAY', ref: 'TXN9812345', debit: '₹2,499.00', credit: '—', balance: '₹1,23,456.00', type: 'debit' },
  { date: '02 Jan 2025', description: 'SALARY CREDIT - ACME CORP', ref: 'SAL20250102', debit: '—', credit: '₹85,000.00', balance: '₹2,08,456.00', type: 'credit' },
  { date: '03 Jan 2025', description: 'NEFT/ICICI0005678/RENT JAN', ref: 'NEFT001234', debit: '₹25,000.00', credit: '—', balance: '₹1,83,456.00', type: 'debit' },
  { date: '05 Jan 2025', description: 'POS/BIGBASKET/GROCERY', ref: 'POS45678', debit: '₹1,234.50', credit: '—', balance: '₹1,82,221.50', type: 'debit' },
  { date: '07 Jan 2025', description: 'INTEREST CREDIT Q4', ref: 'INT2025Q4', debit: '—', credit: '₹3,456.78', balance: '₹1,85,678.28', type: 'credit' },
  { date: '10 Jan 2025', description: 'ATM/SBI00123/CASH WITHDRAWAL', ref: 'ATM98765', debit: '₹10,000.00', credit: '—', balance: '₹1,75,678.28', type: 'debit' },
];

const PreviewTableSection = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative py-24 px-4 sm:px-6 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-indigo-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
            <Table2 className="w-3.5 h-3.5" />
            Live Preview
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4">
            See Your Data <span className="gradient-text">Structured</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Here's a preview of how your bank statement transforms into a clean, sortable table.
          </p>
        </div>

        {/* Table container */}
        <div
          ref={ref}
          className={`glass-card rounded-3xl overflow-hidden transition-all duration-700 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          {/* Table header bar */}
          <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <span className="text-slate-400 text-sm font-medium">statement_jan_2025.xlsx</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-success px-2.5 py-1 rounded-lg text-xs font-medium">
                {sampleTransactions.length} transactions
              </span>
            </div>
          </div>

          {/* Scrollable table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  {['Date', 'Description', 'Reference No.', 'Debit', 'Credit', 'Balance'].map(col => (
                    <th key={col} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        {col}
                        <ArrowUpDown className="w-3 h-3 opacity-40" />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sampleTransactions.map((tx, i) => (
                  <tr
                    key={i}
                    className="table-row-hover border-b border-white/[0.03] transition-colors duration-150"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <td className="px-5 py-4 text-slate-400 whitespace-nowrap font-mono text-xs">{tx.date}</td>
                    <td className="px-5 py-4 text-slate-300 max-w-[240px]">
                      <span className="line-clamp-1">{tx.description}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-500 font-mono text-xs whitespace-nowrap">{tx.ref}</td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {tx.debit !== '—' ? (
                        <div className="flex items-center gap-1.5">
                          <TrendingDown className="w-3.5 h-3.5 text-red-400" />
                          <span className="text-red-400 font-semibold">{tx.debit}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {tx.credit !== '—' ? (
                        <div className="flex items-center gap-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                          <span className="text-green-400 font-semibold">{tx.credit}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-white font-semibold whitespace-nowrap">{tx.balance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="px-6 py-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-400" />
                Total Debits: ₹38,733.50
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                Total Credits: ₹88,456.78
              </span>
            </div>
            <span className="badge-info px-3 py-1 rounded-lg text-xs">Auto-detected: 6 columns</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreviewTableSection;
