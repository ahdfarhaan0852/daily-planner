import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Flame, CheckCircle, TrendingUp, Sparkles, BarChart2, Calendar } from 'lucide-react';

export default function ActivityGraph() {
  const { theme, activityLog } = useGameState();
  const [viewMode, setViewMode] = useState('chart'); // 'chart' or 'heatmap'
  const [period, setPeriod] = useState(7); // 7 or 28 days
  const [hoveredNode, setHoveredNode] = useState(null); // { dateStr, count, x, y, dayName, dateNum }

  const today = new Date();
  const dateList = [];
  
  // Collect data for the last 28 days
  for (let i = 27; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dateList.push({
      dateStr,
      dayName: d.toLocaleDateString('id-ID', { weekday: 'short' }),
      dateNum: d.getDate(),
      formattedDate: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    });
  }

  // Segment dates into weeks (4 weeks of 7 days) for the calendar heatmap view
  const columns = [];
  for (let i = 0; i < 4; i++) {
    columns.push(dateList.slice(i * 7, (i + 1) * 7));
  }

  const getHeatmapColor = (count) => {
    if (!count || count <= 0) {
      return 'bg-stone-105 border-stone-250/70 dark:bg-stone-950/40 dark:border-stone-850';
    }
    
    // Minimalist Warm Stone tones
    if (count === 1) {
      return 'bg-stone-150 border-stone-250 text-stone-750 dark:bg-stone-850 dark:border-stone-750 dark:text-stone-150';
    }
    if (count === 2) {
      return 'bg-stone-250 border-stone-350 text-stone-850 dark:bg-stone-750 dark:border-stone-550 dark:text-stone-105';
    }
    return 'bg-stone-550 border-stone-750 text-white shadow-sm dark:bg-stone-350 dark:border-stone-250 dark:text-stone-850';
  };

  const completions = Object.values(activityLog);
  const totalCompleted = completions.reduce((sum, v) => sum + v, 0);
  const maxCompletions = completions.length > 0 ? Math.max(...completions) : 0;
  
  let activeStreak = 0;
  for (let i = 0; i < 28; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    if (activityLog[dateStr] && activityLog[dateStr] > 0) {
      activeStreak += 1;
    } else if (i > 0) {
      break;
    }
  }

  // SVG Line Chart configurations
  const filteredDates = dateList.slice(-period);
  const svgWidth = 650;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 25;

  const counts = filteredDates.map(d => activityLog[d.dateStr] || 0);
  const maxInPeriod = Math.max(...counts, 3); // default vertical max to at least 3

  // Map values to X, Y coordinates
  const points = filteredDates.map((d, i) => {
    const count = activityLog[d.dateStr] || 0;
    const x = paddingX + (i / (filteredDates.length - 1)) * (svgWidth - 2 * paddingX);
    const y = svgHeight - paddingY - (count / maxInPeriod) * (svgHeight - 2 * paddingY);
    return { x, y, dateStr: d.dateStr, count, dayName: d.dayName, dateNum: d.dateNum, formattedDate: d.formattedDate };
  });

  // Build the line path d attribute (straight line nodes)
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Build the area path d attribute (filled gradient under line)
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`
    : '';

  return (
    <div className={`p-8 md:p-10 space-y-6 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-100 dark:border-stone-800/65 pb-4 text-left">
        <div>
          <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block font-sans">
            Statistik Keaktifan
          </span>
          <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200 flex items-center gap-1.5 font-sans">
            📊 MATRIKS AKTIVITAS HARIAN
          </h4>
        </div>
        
        <div className="flex flex-wrap gap-4 text-[9px] font-bold uppercase tracking-wider text-stone-400 font-mono">
          <div className="flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 text-stone-500" />
            <span>Selesai: {totalCompleted}</span>
          </div>
          <div className="flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-stone-500" />
            <span>Streak: {activeStreak} Hari</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-stone-500" />
            <span>Puncak: {maxCompletions} / Hari</span>
          </div>
        </div>
      </div>

      {/* VIEW CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-1">
        {/* Toggle View Mode */}
        <div className="flex bg-stone-100/70 p-1 border border-stone-200/60 rounded-xl dark:bg-stone-950 dark:border-stone-850">
          <button
            onClick={() => setViewMode('chart')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[9px] font-bold transition-all uppercase tracking-wider ${
              viewMode === 'chart'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                : 'text-stone-450 hover:text-stone-700'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" /> Grafik Tren Garis
          </button>
          <button
            onClick={() => setViewMode('heatmap')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[9px] font-bold transition-all uppercase tracking-wider ${
              viewMode === 'heatmap'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                : 'text-stone-450 hover:text-stone-700'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" /> Kalender Aktivitas
          </button>
        </div>

        {/* Period Selector (Only shown in Chart Mode) */}
        {viewMode === 'chart' && (
          <div className="flex gap-2">
            {[7, 14, 28].map((d) => (
              <button
                key={d}
                onClick={() => setPeriod(d)}
                className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                  period === d
                    ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-200 dark:bg-stone-200 dark:text-stone-900'
                    : 'border-stone-200 text-stone-450 hover:bg-stone-50 dark:border-stone-850 dark:hover:bg-stone-900'
                }`}
              >
                {d} Hari
              </button>
            ))}
          </div>
        )}
      </div>

      {/* HEATMAP GRID VIEW */}
      {viewMode === 'heatmap' && (
        <div className="flex flex-col items-center justify-center py-4 space-y-3">
          <div className="flex gap-2">
            
            <div className="flex flex-col gap-1.5 text-[8px] font-bold text-stone-400 uppercase select-none pr-1.5 font-mono">
              <span className="h-3.5 flex items-center">M</span>
              <span className="h-3.5 flex items-center">S</span>
              <span className="h-3.5 flex items-center">S</span>
              <span className="h-3.5 flex items-center">R</span>
              <span className="h-3.5 flex items-center">K</span>
              <span className="h-3.5 flex items-center">J</span>
              <span className="h-3.5 flex items-center">S</span>
            </div>

            <div className="flex gap-1.5">
              {columns.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1.5">
                  {week.map((day) => {
                    const count = activityLog[day.dateStr] || 0;
                    const heatColor = getHeatmapColor(count);
                    
                    return (
                      <div
                        key={day.dateStr}
                        className={`w-3.5 h-3.5 rounded-md border transition-all duration-300 relative group cursor-pointer ${heatColor}`}
                      >
                        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-stone-900 text-[8px] rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10 font-mono shadow-md font-bold uppercase tracking-wider text-white dark:bg-stone-100 dark:text-stone-950">
                          {day.dayName} {day.dateNum}: {count} Selesai
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

          </div>
          <span className="text-[9px] text-stone-400 uppercase font-semibold font-mono">Representasi Grid Kalender 4 Minggu Terakhir</span>
        </div>
      )}

      {/* INTERACTIVE SVG LINE CHART VIEW */}
      {viewMode === 'chart' && (
        <div className="relative py-2 select-none">
          <div className="overflow-x-auto w-full scrollbar-none">
            <svg 
              viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
              className="w-full min-w-[580px] h-[160px] overflow-visible"
            >
              {/* Define Gradient */}
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-color)" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="var(--accent-color)" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Grid Horizontal Guidelines */}
              {[0, 0.5, 1].map((ratio, idx) => {
                const yVal = paddingY + ratio * (svgHeight - 2 * paddingY);
                return (
                  <line
                    key={idx}
                    x1={paddingX}
                    y1={yVal}
                    x2={svgWidth - paddingX}
                    y2={yVal}
                    stroke="var(--border-card)"
                    strokeWidth="0.8"
                    strokeDasharray="4,4"
                  />
                );
              })}

              {/* Chart Line Gradient Fill */}
              {areaPath && (
                <path d={areaPath} fill="url(#chartGradient)" />
              )}

              {/* Chart Main Path Line */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="var(--accent-color)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Nodes and Mouseover Interactions */}
              {points.map((p, idx) => {
                const isSelected = hoveredNode?.dateStr === p.dateStr;
                return (
                  <g key={p.dateStr}>
                    {/* Invisible Larger Circle for easy hovering */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="12"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredNode(p)}
                      onMouseLeave={() => setHoveredNode(null)}
                    />
                    
                    {/* Visual Circle Node */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 5.5 : 3.5}
                      fill={theme === 'light' ? '#ffffff' : 'var(--bg-secondary)'}
                      stroke="var(--accent-color)"
                      strokeWidth={isSelected ? 3.5 : 2}
                      className="transition-all duration-150 pointer-events-none"
                    />

                    {/* Date/Label under nodes (Show only some values for clarity in 28 days) */}
                    {(period !== 28 || idx % 4 === 0) && (
                      <text
                        x={p.x}
                        y={svgHeight - 6}
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="600"
                        fill="var(--text-muted)"
                        className="font-mono pointer-events-none uppercase tracking-wider"
                      >
                        {p.dayName} {p.dateNum}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* HTML Interactive Absolute Tooltip */}
          {hoveredNode && (
            <div 
              className="absolute bg-white border border-stone-250 p-2.5 rounded-xl shadow-lg text-left text-[10px] space-y-0.5 z-20 pointer-events-none transition-opacity duration-200 dark:bg-stone-950 dark:border-stone-800"
              style={{
                left: `${(hoveredNode.x / svgWidth) * 100}%`,
                top: `${(hoveredNode.y / svgHeight) * 100 - 35}%`,
                transform: 'translateX(-50%)',
              }}
            >
              <p className="font-bold text-stone-500 uppercase tracking-wider text-[8px]">{hoveredNode.formattedDate}</p>
              <p className="font-semibold text-stone-800 dark:text-stone-100 font-mono">
                🚀 Selesai: <span className="font-extrabold text-stone-900 dark:text-stone-50">{hoveredNode.count} Quest</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Motivational Tagline */}
      <div className="text-[10px] text-stone-400 leading-snug flex items-center justify-center gap-1.5 uppercase font-bold tracking-wider text-center pt-2">
        <Sparkles className="w-3.5 h-3.5 text-stone-400" />
        <span>TETAP KONSISTEN SETIAP HARI UNTUK MENUMBUHKAN PET COMPANION ANDA!</span>
      </div>

    </div>
  );
}
