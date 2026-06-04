import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function FinancePlanner() {
  const {
    theme,
    financeTransactions,
    financeGoals,
    addTransaction,
    deleteTransaction,
    addFinanceGoal,
    deleteFinanceGoal,
    contributeToGoal
  } = useGameState();

  const [activeTab, setActiveTab] = useState('ledger'); 
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('needs');
  const [selectedGoalId, setSelectedGoalId] = useState('');

  // Goals
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  // Interactive Hover Category state
  const [hoveredCategory, setHoveredCategory] = useState(null);

  const handleAddTx = (e) => {
    e.preventDefault();
    if (!desc.trim() || !amount) return;
    const parsedAmount = parseFloat(amount);
    
    if (type === 'expense' && category === 'savings' && selectedGoalId) {
      contributeToGoal(selectedGoalId, parsedAmount, desc);
      setSelectedGoalId('');
    } else {
      addTransaction(desc, parsedAmount, type, category);
    }
    setDesc('');
    setAmount('');
  };

  const handleTypeChange = (val) => {
    setType(val);
    if (val === 'income') {
      setCategory('needs');
      setSelectedGoalId('');
    }
  };

  const handleCategoryChange = (val) => {
    setCategory(val);
    if (val === 'savings') {
      const firstActive = financeGoals.find(g => !g.completed);
      if (firstActive) {
        setSelectedGoalId(firstActive.id);
      } else {
        setSelectedGoalId('');
      }
    } else {
      setSelectedGoalId('');
    }
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (!goalName.trim() || !goalTarget) return;
    addFinanceGoal(goalName, parseFloat(goalTarget));
    setGoalName('');
    setGoalTarget('');
  };

  // Calculations
  const incomeTotal = financeTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenseTotal = financeTransactions
    .filter(t => t.type === 'expense' && t.category !== 'savings')
    .reduce((sum, t) => sum + t.amount, 0);

  const savingsTotal = financeTransactions
    .filter(t => t.type === 'expense' && t.category === 'savings')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = incomeTotal - expenseTotal - savingsTotal;

  // Category splits
  const categories = ['savings', 'needs', 'wants'];
  const categoryTotals = categories.reduce((acc, cat) => {
    acc[cat] = financeTransactions
      .filter(t => t.type === 'expense' && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    return acc;
  }, {});

  const totalExpenseSplit = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);

  // Muted pastel colors matching index.css vars
  const categoryHexColors = {
    savings: '#ccbfa3',  // Pastel Gold
    needs: '#a3b8cc',    // Pastel Slate Blue
    wants: '#cca3a3'     // Pastel Rose
  };

  const categoryNames = {
    savings: 'Tabungan',
    needs: 'Kebutuhan',
    wants: 'Hobi / Keinginan'
  };

  // Donut SVG Math calculations
  const radius = 38;
  const C = 2 * Math.PI * radius; // ~238.76
  let accumulatedPct = 0;

  const segments = categories.map((cat) => {
    const val = categoryTotals[cat];
    const pct = totalExpenseSplit > 0 ? val / totalExpenseSplit : 0;
    const strokeLength = pct * C;
    const strokeOffset = -accumulatedPct * C;
    accumulatedPct += pct;
    return {
      cat,
      val,
      pct,
      strokeLength,
      strokeOffset
    };
  });

  return (
    <div className={`p-8 md:p-10 space-y-8 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-100 dark:border-stone-800/65 pb-4 text-left">
        <div>
          <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block">
            Dompet & Tabungan
          </span>
          <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200 font-sans">
            📊 KEUANGAN & TARGET BELANJA
          </h4>
        </div>

        <div className="flex gap-1 bg-stone-100/70 p-1 border border-stone-200/60 rounded-xl dark:bg-stone-950 dark:border-stone-850">
          {[
            { id: 'ledger', label: 'LAPORAN ALOKASI' },
            { id: 'goals', label: 'TARGET TABUNGAN' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-[10px] font-bold tracking-wider rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-450 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* QUICK CASH HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-4 rounded-xl text-left">
          <span className="text-[8px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Income</span>
          <div className="text-xs sm:text-[13px] font-bold text-[var(--text-main)] mt-1 truncate font-mono">
            Rp {incomeTotal.toLocaleString()}
          </div>
        </div>
        <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-4 rounded-xl text-left">
          <span className="text-[8px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Expense</span>
          <div className="text-xs sm:text-[13px] font-bold text-[var(--text-muted)] mt-1 truncate font-mono">
            Rp {expenseTotal.toLocaleString()}
          </div>
        </div>
        <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-4 rounded-xl text-left">
          <span className="text-[8px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Tabungan</span>
          <div className="text-xs sm:text-[13px] font-bold text-stone-550 mt-1 truncate font-mono dark:text-stone-300">
            Rp {savingsTotal.toLocaleString()}
          </div>
        </div>
        <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-4 rounded-xl text-left">
          <span className="text-[8px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Net Saldo</span>
          <div className={`text-xs sm:text-[13px] font-bold mt-1 truncate font-mono text-[var(--text-main)]`}>
            Rp {netBalance.toLocaleString()}
          </div>
        </div>
      </div>

      {/* TAB 1: LEDGER SPLITS */}
      {activeTab === 'ledger' && (
        <div className="space-y-8">
          
          {/* Donut Chart Finansial (SVG Donut Chart) */}
          <div className="p-6 bg-[var(--bg-input)] border border-[var(--border-card)] rounded-2xl text-left flex flex-col md:flex-row items-center justify-around gap-8">
            
            {/* SVG Donut */}
            <div className="relative w-44 h-44 shrink-0 select-none">
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90 overflow-visible">
                {totalExpenseSplit <= 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke="var(--border-card)"
                    strokeWidth="8"
                  />
                ) : (
                  segments.map((seg) => {
                    if (seg.val <= 0) return null;
                    const isHovered = hoveredCategory === seg.cat;
                    return (
                      <circle
                        key={seg.cat}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        stroke={categoryHexColors[seg.cat]}
                        strokeWidth={isHovered ? 11 : 8}
                        strokeDasharray={`${seg.strokeLength} ${C - seg.strokeLength}`}
                        strokeDashoffset={seg.strokeOffset}
                        strokeLinecap="round"
                        className="transition-all duration-300 cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(seg.cat)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      />
                    );
                  })
                )}
              </svg>

              {/* Absolute Overlaid Center Labels */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center p-4">
                {hoveredCategory === null ? (
                  <>
                    <span className="text-[8px] text-[var(--text-muted)] uppercase tracking-wider font-bold">TOTAL ALOKASI</span>
                    <span className="text-xs font-bold text-[var(--text-main)] font-mono mt-0.5">
                      Rp {totalExpenseSplit.toLocaleString()}
                    </span>
                  </>
                ) : (
                  <>
                    <span 
                      className="text-[8px] uppercase tracking-wider font-bold" 
                      style={{ color: categoryHexColors[hoveredCategory] }}
                    >
                      {categoryNames[hoveredCategory]}
                    </span>
                    <span className="text-xs font-bold text-[var(--text-main)] font-mono mt-0.5">
                      Rp {categoryTotals[hoveredCategory].toLocaleString()}
                    </span>
                    <span className="text-[8px] text-[var(--text-muted)] font-bold font-mono mt-0.5">
                      {totalExpenseSplit > 0 ? Math.round((categoryTotals[hoveredCategory] / totalExpenseSplit) * 100) : 0}%
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Legends Panel */}
            <div className="flex-1 space-y-4 w-full">
              <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold block border-b border-[var(--border-card)] pb-2">
                Alokasi Pengeluaran Finansial
              </span>
              
              {totalExpenseSplit > 0 ? (
                <div className="space-y-3.5">
                  {categories.map((cat) => {
                    const val = categoryTotals[cat];
                    const percent = totalExpenseSplit > 0 ? Math.round((val / totalExpenseSplit) * 100) : 0;
                    const isHovered = hoveredCategory === cat;
                    
                    return (
                      <div 
                        key={cat} 
                        className={`flex justify-between items-center p-2 rounded-xl transition-colors duration-150 ${
                          isHovered 
                            ? 'bg-stone-100/50 dark:bg-stone-950/20' 
                            : 'bg-transparent'
                        }`}
                        onMouseEnter={() => setHoveredCategory(cat)}
                        onMouseLeave={() => setHoveredCategory(null)}
                      >
                        <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                          <span 
                            className="w-2.5 h-2.5 rounded-full shrink-0" 
                            style={{ backgroundColor: categoryHexColors[cat] }} 
                          />
                          <span className="text-[var(--text-muted)] font-medium">{categoryNames[cat]}</span>
                        </div>
                        <span className="text-[var(--text-main)] font-mono text-xs font-bold">
                          {percent}% (Rp {val.toLocaleString()})
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)] italic">Belum ada catatan pengeluaran harian.</p>
              )}
            </div>

          </div>

          {/* Add transaction form */}
          <form onSubmit={handleAddTx} className="p-6 border border-[var(--border-card)] bg-[var(--bg-input)] rounded-2xl text-left space-y-4">
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold block">
              Catat Keuangan Baru
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Deskripsi (contoh: Pendaftaran Gym)"
                className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
              />

              <input
                type="number"
                required
                min={100}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Nominal (Rp)"
                className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100 font-mono"
              />

              <select
                value={type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-750 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100"
              >
                <option value="expense">💸 Pengeluaran (Expense)</option>
                <option value="income">📈 Pemasukan (Income)</option>
              </select>

              <select
                value={category}
                disabled={type === 'income'}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="sm:col-span-3 p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-750 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100"
              >
                <option value="needs">🧱 Kebutuhan Utama (Makan, Transport, Suplemen)</option>
                <option value="wants">🍺 Kebutuhan Sekunder (Kopi, Bioskop, Hobi)</option>
                <option value="savings">💰 Tabungan (Simpanan Target)</option>
              </select>

              {type === 'expense' && category === 'savings' && (
                <div className="sm:col-span-3 space-y-2 animate-fade-in text-left">
                  {financeGoals.length > 0 ? (
                    <div className="flex flex-col space-y-1.5">
                      <label className="text-[10px] text-[var(--text-muted)] font-bold uppercase tracking-wider">
                        Alokasikan ke Target Tabungan
                      </label>
                      <select
                        value={selectedGoalId}
                        onChange={(e) => setSelectedGoalId(e.target.value)}
                        className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-750 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100"
                      >
                        <option value="">💰 Tabungan Umum (Tanpa Target)</option>
                        {financeGoals.map((g) => (
                          <option key={g.id} value={g.id} disabled={g.completed}>
                            🎯 {g.name} {g.completed ? '(Tercapai)' : `(Terkumpul Rp ${g.currentSaved.toLocaleString()} / Rp ${g.targetAmount.toLocaleString()})`}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="p-3 bg-stone-100/50 dark:bg-stone-950/20 border border-dashed border-stone-300 dark:border-stone-800 rounded-lg text-left">
                      <p className="text-[10px] text-[var(--text-muted)]">
                        💡 <strong>Tip:</strong> Anda belum memiliki Target Tabungan. Transaksi ini akan dicatat sebagai Tabungan Umum. Anda dapat membuat target di tab <strong>"TARGET TABUNGAN"</strong> agar tersinkronisasi secara otomatis.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className={`w-full py-2.5 text-xs font-bold uppercase ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              Catat Transaksi
            </button>
          </form>

          {/* Transactions registry */}
          <div className="space-y-3 text-left">
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold block">Riwayat Transaksi</span>
            <div className="max-h-52 overflow-y-auto space-y-2 pr-1.5">
              {financeTransactions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic">Belum ada riwayat transaksi.</p>
              ) : (
                financeTransactions.map((t) => (
                  <div key={t.id} className="flex justify-between items-center bg-[var(--bg-input)] p-3 rounded-xl border border-[var(--border-card)] text-xs text-[var(--text-main)]">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <span className="p-1.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-card)]">
                        {t.type === 'income' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      </span>
                      <div className="truncate">
                        <span className="font-semibold block truncate max-w-[180px] font-sans">{t.description}</span>
                        <span className="text-[8px] text-[var(--text-muted)] uppercase tracking-wider font-bold">{categoryNames[t.category] || t.category}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-[var(--text-main)]">
                        {t.type === 'income' ? '+' : '-'} Rp {t.amount.toLocaleString()}
                      </span>
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="text-stone-450 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: SAVINGS GOALS */}
      {activeTab === 'goals' && (
        <div className="space-y-6">
          
          {/* Goal Creator */}
          <form onSubmit={handleAddGoal} className="p-5 border border-[var(--border-card)] bg-[var(--bg-input)] rounded-2xl text-left space-y-4">
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold block">
              Buat Target Tabungan Baru
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Nama target (contoh: Monitor 4K)"
                className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
              />

              <input
                type="number"
                required
                min={1000}
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                placeholder="Harga Barang Target (Rp)"
                className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100 font-mono"
              />
            </div>

            <button
              type="submit"
              className={`w-full py-2.5 text-xs font-bold uppercase ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              Simpan Target Tabungan
            </button>
          </form>

          {/* Goals lists */}
          <div className="space-y-4 text-left">
            <span className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider font-bold block">Daftar Target Tabungan</span>
            
            {financeGoals.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic">Belum ada target tabungan yang dibuat.</p>
            ) : (
              financeGoals.map((g) => {
                const percent = Math.min(100, Math.round((g.currentSaved / g.targetAmount) * 100));
                
                return (
                  <div key={g.id} className="bg-[var(--bg-input)] p-5 rounded-2xl border border-[var(--border-card)] space-y-4 animate-fade-in">
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="font-semibold text-xs text-[var(--text-main)] flex items-center gap-1.5 font-sans">
                          🎯 {g.name}
                        </h5>
                        <span className="text-[9px] text-[var(--text-muted)] font-bold block uppercase font-mono mt-1">
                          Target: Rp {g.targetAmount.toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        {g.completed && (
                          <span className="px-2.5 py-0.5 border border-[var(--border-card)] bg-[var(--bg-secondary)] text-[var(--text-main)] text-[8px] font-bold rounded-full uppercase">
                            Penuh (+200 XP)
                          </span>
                        )}
                        <button
                          onClick={() => deleteFinanceGoal(g.id)}
                          className="text-stone-450 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-[9px] text-[var(--text-muted)] font-bold font-mono">
                        <span>Terkumpul: Rp {g.currentSaved.toLocaleString()}</span>
                        <span>{percent}%</span>
                      </div>
                      <div className="w-full h-1 bg-stone-150 rounded-full overflow-hidden dark:bg-stone-950">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ 
                            width: `${percent}%`, 
                            backgroundColor: g.completed ? 'var(--pet-bar)' : 'var(--gold-bar)' 
                          }}
                        />
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

    </div>
  );
}
