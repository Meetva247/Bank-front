import { useState, useMemo } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  IndianRupee,
  AlertCircle,
  ArrowLeft,
  FileJson,
  Layers,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';

const BACKEND_URL = 'http://localhost:8000';
const ITEMS_PER_PAGE = 10;

function App() {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionData, setSessionData] = useState(null);

  // Interactive filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  /* ── Drag & Drop ─────────────────────────── */
  const handleDragOver = (e) => e.preventDefault();

  const handleDragEnter = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      handleUpload(droppedFile);
    } else {
      setError('Please upload a valid PDF bank statement.');
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      handleUpload(selectedFile);
    }
  };

  /* ── Upload PDF ──────────────────────────── */
  const handleUpload = async (uploadFile) => {
    setIsLoading(true);
    setError(null);
    setSessionData(null);

    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const response = await fetch(`${BACKEND_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to parse the bank statement PDF.');
      }

      const data = await response.json();
      setSessionData(data);
    } catch (err) {
      setError(err.message);
      setFile(null);
    } finally {
      setIsLoading(false);
    }
  };

  /* ── Download Excel ──────────────────────── */
  const handleDownloadExcel = async () => {
    if (!sessionData) return;
    setIsDownloading(true);
    setError(null);
    try {
      const response = await fetch(
        `${BACKEND_URL}/api/download/${sessionData.session_id}`
      );
      if (!response.ok) throw new Error('Failed to retrieve file from server.');

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;

      const baseName = file ? file.name.replace(/\.[^/.]+$/, '') : 'bank';
      link.setAttribute('download', `${baseName}_statement_summary.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      setError(`Excel download failed: ${err.message}`);
    } finally {
      setIsDownloading(false);
    }
  };

  /* ── Download JSON ───────────────────────── */
  const handleDownloadJson = () => {
    if (!sessionData) return;
    const cleanTransactions = sessionData.transactions.map((tx) => {
      // eslint-disable-next-line no-unused-vars
      const { _date_std, _is_duplicate, ...cleanTx } = tx;
      return cleanTx;
    });
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(cleanTransactions, null, 2)
    )}`;
    const anchor = document.createElement('a');
    anchor.setAttribute('href', jsonString);
    anchor.setAttribute('download', 'bank_transactions.json');
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  /* ── Reset ───────────────────────────────── */
  const handleReset = () => {
    setFile(null);
    setSessionData(null);
    setError(null);
    setSearchQuery('');
    setFilterType('All');
    setCurrentPage(1);
  };

  /* ── Column helpers ──────────────────────── */
  const debitKeywords  = ['debit', 'withdrawal', 'withdrawals', 'dr', 'payment', 'withdrawalamt.'];
  const creditKeywords = ['credit', 'deposit', 'deposits', 'cr', 'receipt', 'depositamt.'];

  const isAmountOrBalanceCol = (col) => {
    const amtKw = ['debit', 'credit', 'balance', 'withdrawal', 'deposit', 'amount', 'closing'];
    return amtKw.some((kw) => col.toLowerCase().includes(kw));
  };

  const isDebitCol = (col) =>
    debitKeywords.some((kw) => col.toLowerCase().includes(kw));

  /* ── Filtered Transactions ───────────────── */
  const filteredTransactions = useMemo(() => {
    if (!sessionData) return [];

    let debitCol = null;
    let creditCol = null;
    sessionData.headers.forEach((h) => {
      const lower = h.toLowerCase();
      if (debitKeywords.some((kw) => lower.includes(kw)) && !debitCol)  debitCol  = h;
      if (creditKeywords.some((kw) => lower.includes(kw)) && !creditCol) creditCol = h;
    });

    return sessionData.transactions.filter((tx) => {
      const descKw = ['description', 'narration', 'particulars', 'remarks', 'details'];
      let descVal = '';
      sessionData.headers.forEach((h) => {
        if (descKw.some((kw) => h.toLowerCase().includes(kw))) descVal = tx[h] || '';
      });
      if (!descVal)
        descVal = Object.values(tx).filter((v) => typeof v === 'string').join(' ');

      const matchesSearch = descVal.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesType = true;
      if (filterType === 'Debit')  matchesType = debitCol  && tx[debitCol]  !== null;
      if (filterType === 'Credit') matchesType = creditCol && tx[creditCol] !== null;

      return matchesSearch && matchesType;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionData, searchQuery, filterType]);

  /* ── Pagination ──────────────────────────── */
  const totalPages = Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE) || 1;

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  /* ── Monthly Chart Data ──────────────────── */
  const monthlyChartData = useMemo(() => {
    if (!sessionData) return [];

    let debitCol = null;
    let creditCol = null;
    sessionData.headers.forEach((h) => {
      const lower = h.toLowerCase();
      if (debitKeywords.some((kw) => lower.includes(kw)) && !debitCol)  debitCol  = h;
      if (creditKeywords.some((kw) => lower.includes(kw)) && !creditCol) creditCol = h;
    });

    const months = {};
    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

    sessionData.transactions.forEach((tx) => {
      const parts = tx._date_std ? tx._date_std.split('-') : [];
      if (parts.length === 3) {
        const key = `${parts[1]}-${parts[2]}`;
        if (!months[key]) months[key] = { raw: key, income: 0, expense: 0 };
        if (creditCol && tx[creditCol] != null) months[key].income  += parseFloat(tx[creditCol]) || 0;
        if (debitCol  && tx[debitCol]  != null) months[key].expense += parseFloat(tx[debitCol])  || 0;
      }
    });

    return Object.values(months)
      .map((v) => {
        const [m, y] = v.raw.split('-');
        return {
          month: `${monthNames[parseInt(m) - 1]} ${y}`,
          income:  parseFloat((v.income  || 0).toFixed(2)),
          expense: parseFloat((v.expense || 0).toFixed(2)),
          rawKey: v.raw,
        };
      })
      .sort((a, b) => {
        const [m1, y1] = a.rawKey.split('-');
        const [m2, y2] = b.rawKey.split('-');
        return new Date(y1, m1 - 1) - new Date(y2, m2 - 1);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionData]);

  /* ── Render ──────────────────────────────── */
  return (
    <div className="app-container">

      {/* ── Header ── */}
      <header className="header">
        <h1>Bank Statement Parser</h1>
        <p>
          Convert bank statement PDFs into beautifully structured interactive
          Excel sheets. Dynamically extracts ALL columns exactly as they appear in
          the PDF.
        </p>
      </header>

      {/* ── Error Banner ── */}
      {error && (
        <div className="error-banner">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* ── Upload Zone ── */}
      {!isLoading && !sessionData && (
        <div
          className={`upload-zone glass-card${isDragging ? ' drag-active' : ''}`}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('pdfFile').click()}
        >
          <div className="upload-icon-container">
            <UploadCloud size={32} />
          </div>
          <h3>Upload Statement PDF</h3>
          <p>Drag and drop your bank statement PDF file here, or click to browse</p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.75rem', opacity: 0.7 }}>
            Supports dynamic column statement tables (Digital or scanned PDF formats)
          </p>
          <input
            type="file"
            id="pdfFile"
            className="file-input"
            accept="application/pdf"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* ── Loading Spinner ── */}
      {isLoading && (
        <div className="spinner-container glass-card">
          <div className="spinner" />
          <h3>Processing Bank Statement...</h3>
          <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
            Scanning columns dynamically, standardising cell values, and generating
            Excel workbook...
          </p>
        </div>
      )}

      {/* ── Dashboard ── */}
      {sessionData && (
        <div>

          {/* Stat Cards */}
          <div className="dashboard-grid">
            <div className="glass-card stat-card income-theme">
              <div className="stat-icon"><TrendingUp size={24} /></div>
              <div className="stat-content">
                <h4>Total Income</h4>
                <div className="stat-val">
                  ₹{sessionData.summary.total_income.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="glass-card stat-card expense-theme">
              <div className="stat-icon"><TrendingDown size={24} /></div>
              <div className="stat-content">
                <h4>Total Expenses</h4>
                <div className="stat-val">
                  ₹{sessionData.summary.total_expense.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="glass-card stat-card savings-theme">
              <div className="stat-icon"><IndianRupee size={24} /></div>
              <div className="stat-content">
                <h4>Net Savings</h4>
                <div className="stat-val">
                  ₹{sessionData.summary.net_savings.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
            </div>

            <div className="glass-card stat-card count-theme">
              <div className="stat-icon"><Layers size={24} /></div>
              <div className="stat-content">
                <h4>Total Transactions</h4>
                <div className="stat-val">{sessionData.summary.count} rows</div>
              </div>
            </div>
          </div>

          {/* Monthly Bar Chart */}
          {monthlyChartData.length > 0 && (
            <div className="glass-card chart-card">
              <h3>Monthly Income vs Expenses</h3>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyChartData}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="month"
                      stroke="var(--text-muted)"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="var(--text-muted)"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#131b2e',
                        border: '1px solid var(--border-color)',
                        borderRadius: '6px',
                      }}
                      labelStyle={{ color: '#fff', fontWeight: 600 }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Bar dataKey="income"  name="Income (₹)"   fill="var(--credit)" radius={[4,4,0,0]} />
                    <Bar dataKey="expense" name="Expenses (₹)" fill="var(--debit)"  radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="actions-panel">
            <div className="search-filter-group">
              <input
                type="text"
                className="search-input"
                placeholder="Search transaction details..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              />
              <select
                className="select-input"
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
              >
                <option value="All">All Transactions</option>
                <option value="Debit">Expenses (Debits)</option>
                <option value="Credit">Income (Credits)</option>
              </select>
            </div>

            <div className="btn-group">
              <button
                className="btn btn-secondary"
                onClick={handleDownloadJson}
                title="Download clean JSON array"
              >
                <FileJson size={18} />
                JSON
              </button>

              <button
                className="btn"
                onClick={handleDownloadExcel}
                disabled={isDownloading}
                title="Download formatted Excel workbook"
              >
                {isDownloading ? (
                  <RefreshCw
                    size={18}
                    style={{ animation: 'spin 1s infinite linear' }}
                  />
                ) : (
                  <FileSpreadsheet size={18} />
                )}
                {isDownloading ? 'Downloading...' : 'Download Excel'}
              </button>

              <button
                className="btn btn-secondary"
                onClick={handleReset}
                title="Clear and upload new file"
              >
                <ArrowLeft size={18} />
                Upload New
              </button>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="glass-card table-card">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    {sessionData.headers.map((h) => {
                      const isNumeric = isAmountOrBalanceCol(h);
                      const isDesc =
                        h.toLowerCase().includes('description') ||
                        h.toLowerCase().includes('narration') ||
                        h.toLowerCase().includes('particulars');
                      return (
                        <th
                          key={h}
                          style={{
                            textAlign: isNumeric ? 'right' : 'center',
                            ...(isDesc ? { minWidth: '250px' } : { width: '130px' }),
                          }}
                        >
                          {h}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {paginatedTransactions.length > 0 ? (
                    paginatedTransactions.map((tx, idx) => {
                      const rawIndex = sessionData.transactions.findIndex(
                        (t) => t === tx
                      );
                      return (
                        <tr
                          key={rawIndex !== -1 ? rawIndex : idx}
                          className={tx._is_duplicate ? 'duplicate-row' : ''}
                        >
                          {sessionData.headers.map((h) => {
                            const val = tx[h];
                            const isNumeric = isAmountOrBalanceCol(h);
                            const isDesc =
                              h.toLowerCase().includes('description') ||
                              h.toLowerCase().includes('narration') ||
                              h.toLowerCase().includes('particulars');
                            return (
                              <td
                                key={h}
                                style={{
                                  textAlign: isNumeric
                                    ? 'right'
                                    : isDesc
                                    ? 'left'
                                    : 'center',
                                }}
                                className={
                                  isNumeric
                                    ? isDebitCol(h)
                                      ? 'amount-debit'
                                      : 'amount-credit'
                                    : ''
                                }
                              >
                                {isNumeric && typeof val === 'number'
                                  ? `₹${val.toLocaleString('en-IN', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}`
                                  : val !== null &&
                                    val !== undefined &&
                                    val !== ''
                                  ? val
                                  : '-'}

                                {isDesc && tx._is_duplicate && (
                                  <span
                                    className="duplicate-badge"
                                    title="Identical transaction found in document"
                                  >
                                    <AlertCircle size={10} /> Duplicate
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={sessionData.headers.length}
                        style={{
                          textAlign: 'center',
                          padding: '3rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        No transactions found matching your filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination-wrapper">
              <div className="pagination-info">
                Showing{' '}
                {filteredTransactions.length > 0
                  ? (currentPage - 1) * ITEMS_PER_PAGE + 1
                  : 0}{' '}
                to{' '}
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredTransactions.length
                )}{' '}
                of {filteredTransactions.length} entries
              </div>
              <div className="pagination-buttons">
                <button
                  className="btn-page"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  Prev
                </button>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 0.5rem',
                    fontSize: '0.9rem',
                  }}
                >
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  className="btn-page"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;
