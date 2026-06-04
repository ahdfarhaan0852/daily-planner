import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Plus, Check, Trash2, ShieldAlert, Flame, ChevronDown, ChevronUp } from 'lucide-react';

export default function QuestBoard() {
  const { 
    theme, 
    quests, 
    customTags, 
    getDifficultyRewards,
    addQuest, 
    deleteQuest, 
    completeQuest, 
    toggleBossSubtask,
    analyzeQuestDifficulty
  } = useGameState();

  const [activeTab, setActiveTab] = useState('all'); 
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [title, setTitle] = useState('');
  const [questType, setQuestType] = useState('todo'); 
  const [category, setCategory] = useState('physical');
  const [bossName, setBossName] = useState('');
  const [subtasksInput, setSubtasksInput] = useState('');
  
  const [expandedBossId, setExpandedBossId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    let subtasks = [];
    if (questType === 'boss' && subtasksInput.trim()) {
      subtasks = subtasksInput
        .split('\n')
        .filter(t => t.trim() !== '')
        .map((t, idx) => ({
          id: `sub_${Date.now()}_${idx}`,
          title: t.trim(),
          completed: false
        }));
    }

    addQuest({
      title,
      type: questType,
      category,
      bossName: questType === 'boss' ? (bossName || 'Target Utama Proyek') : undefined,
      subtasks: questType === 'boss' ? subtasks : undefined
    });

    setTitle('');
    setQuestType('todo');
    setCategory('physical');
    setBossName('');
    setSubtasksInput('');
    setShowAddForm(false);
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'trivial': return 'text-stone-500 border-stone-200 bg-stone-50 dark:text-stone-400 dark:border-stone-800 dark:bg-stone-900/30';
      case 'casual': return 'text-stone-600 border-stone-200 bg-stone-100/50 dark:text-stone-400 dark:border-stone-800 dark:bg-stone-900/30';
      case 'adept': return 'text-stone-700 border-stone-300 bg-stone-100 dark:text-stone-300 dark:border-stone-700 dark:bg-stone-900/50';
      case 'expert': return 'text-stone-800 border-stone-400 bg-stone-200/40 dark:text-stone-250 dark:border-stone-600 dark:bg-stone-800/40';
      case 'master': return 'text-stone-900 border-stone-400 bg-stone-200/80 dark:text-stone-100 dark:border-stone-500 dark:bg-stone-800';
      case 'grandmaster': return 'text-white border-stone-900 bg-stone-900 dark:text-stone-900 dark:border-stone-100 dark:bg-stone-100';
      default: return 'text-stone-700 border-stone-300 bg-stone-100 dark:text-stone-300';
    }
  };

  const getTagDisplay = (cat) => {
    return customTags[cat] || cat;
  };

  const filteredQuests = quests.filter((q) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'dailies') return q.type === 'daily';
    if (activeTab === 'todos') return q.type === 'todo';
    if (activeTab === 'bosses') return q.type === 'boss';
    return true;
  });

  // Calculate live difficulty and reward previews in real-time as the user types
  const liveDifficulty = title.trim() ? analyzeQuestDifficulty(title) : 'adept';
  const liveRewards = getDifficultyRewards(liveDifficulty);

  return (
    <div className={`p-8 md:p-10 space-y-6 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Tab Menu Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-100 dark:border-stone-800/65 pb-4">
        <div className="flex gap-1 bg-stone-100/70 p-1 border border-stone-200/60 rounded-xl dark:bg-stone-950 dark:border-stone-850">
          {[
            { id: 'all', label: 'SEMUA MISI' },
            { id: 'dailies', label: 'HARIAN' },
            { id: 'todos', label: 'TUGAS' },
            { id: 'bosses', label: 'PROYEK' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-[10px] font-bold tracking-wider rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-450 hover:text-stone-600 dark:hover:text-stone-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`py-2 px-4 flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider ${
            theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
          }`}
        >
          <Plus className="w-3.5 h-3.5" /> QUEST BARU
        </button>
      </div>

      {/* Quest Creator Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="p-6 border border-stone-200 bg-stone-50/50 rounded-xl text-left space-y-4 animate-fade-in dark:border-stone-800 dark:bg-stone-950/20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="md:col-span-2">
              <label className="block text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                Judul Quest / Tugas
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Lari pagi 5 KM / Cuci piring makan / Belajar coding 1 jam"
                className="w-full p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
              />
            </div>

            <div>
              <label className="block text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                Jenis Quest
              </label>
              <select
                value={questType}
                onChange={(e) => setQuestType(e.target.value)}
                className="w-full p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100"
              >
                <option value="todo">🎯 Sekali Selesai (Bounty Task)</option>
                <option value="daily">📅 Harian / Rutinitas (Daily Routine)</option>
                <option value="boss">👹 Proyek Besar (Epic Goal)</option>
              </select>
            </div>

            <div>
              <label className="block text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                Kategori Aliansi
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-700 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100"
              >
                <option value="physical">💪 {getTagDisplay('physical')}</option>
                <option value="intellectual">🔮 {getTagDisplay('intellectual')}</option>
                <option value="work">🏢 {getTagDisplay('work')}</option>
                <option value="chores">🧹 {getTagDisplay('chores')}</option>
              </select>
            </div>

            {/* Real-time calculated difficulty preview card */}
            <div className="md:col-span-2 bg-stone-50 border border-stone-200 p-4 rounded-xl dark:bg-stone-950/20 dark:border-stone-850 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <span className="text-[8px] text-stone-400 uppercase tracking-wider font-bold block">SISTEM DETEKSI KESULITAN OTOMATIS</span>
                <span className="text-xs font-bold text-stone-800 dark:text-stone-250 uppercase tracking-wider font-sans">
                  👑 {liveDifficulty}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[9px] text-stone-500 font-bold uppercase tracking-wider font-mono dark:text-stone-400">
                  Ganjaran: +{liveRewards.xp} Pet XP / +{liveRewards.gold} Gold
                </span>
              </div>
            </div>

          </div>

          {questType === 'boss' && (
            <div className="space-y-4 pt-4 border-t border-stone-200 dark:border-stone-800/80 animate-fade-in">
              <div>
                <label className="block text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                  Nama Proyek Besar / Target Akhir
                </label>
                <input
                  type="text"
                  value={bossName}
                  onChange={(e) => setBossName(e.target.value)}
                  placeholder="Contoh: Merilis Website Portofolio"
                  className="w-full p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="block text-[9px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                  Langkah-Langkah Pencapaian (Satu per baris)
                </label>
                <textarea
                  rows={3}
                  value={subtasksInput}
                  onChange={(e) => setSubtasksInput(e.target.value)}
                  placeholder="Membuat kerangka UI di Figma&#10;Melakukan coding frontend di React&#10;Menghubungkan domain & hosting"
                  className="w-full p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
                />
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className={`flex-1 py-3 text-xs font-bold uppercase ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              👑 LAUNCH QUEST BARU
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-5 py-2.5 border border-stone-200 rounded-xl hover:bg-stone-100 text-stone-500 text-xs font-semibold dark:border-stone-850 dark:hover:bg-stone-900 dark:text-stone-400"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Quest Lists Display */}
      <div className="space-y-3">
        {filteredQuests.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[var(--border-card)] bg-[var(--bg-input)] opacity-60 rounded-2xl">
            <ShieldAlert className="w-8 h-8 mx-auto text-[var(--text-muted)] mb-2.5" />
            <p className="text-xs text-[var(--text-muted)] font-semibold uppercase tracking-wider">
              Semua Misi Bersih! Silakan buat quest baru.
            </p>
          </div>
        ) : (
          filteredQuests.map((q) => {
            const isCompleted = q.completed;
            const diffStyle = getDifficultyColor(q.difficulty);
            const rewards = getDifficultyRewards(q.difficulty);
            
            return (
              <div 
                key={q.id}
                className={`border p-5 rounded-2xl transition-all duration-300 relative overflow-hidden text-left ${
                  isCompleted 
                    ? 'border-[var(--border-card)] bg-[var(--bg-input)] opacity-40' 
                    : 'border-[var(--border-card)] bg-[var(--bg-secondary)] hover:border-[var(--border-focus)] shadow-sm'
                }`}
              >
                {/* Thin side bar tag in earth-tone pastel */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${
                  q.type === 'daily' ? 'bg-stone-300 dark:bg-stone-600' : (q.type === 'boss' ? 'bg-stone-400 dark:bg-stone-500' : 'bg-stone-200 dark:bg-stone-700')
                }`} />

                <div className="flex items-start justify-between gap-4 pl-2">
                  
                  <div className="flex-1 space-y-2.5 overflow-hidden">
                    
                    {/* Tags row */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[8px] font-bold tracking-wider uppercase">
                      <span className={`px-2 py-0.5 border rounded-full ${diffStyle}`}>
                        {q.difficulty} (+{q.type === 'boss' ? '250' : rewards.xp} XP)
                      </span>
                      <span className="px-2 py-0.5 border border-[var(--border-card)] text-[var(--text-muted)] rounded-full bg-[var(--bg-input)]">
                        {q.type === 'daily' ? 'Harian' : (q.type === 'boss' ? 'Proyek' : 'Tugas')}
                      </span>
                      <span className="px-2 py-0.5 border border-[var(--border-card)] text-[var(--text-muted)] opacity-80 rounded-full bg-[var(--bg-input)]">
                        🏷️ {getTagDisplay(q.category)}
                      </span>
                      
                      {q.type === 'daily' && q.streak > 0 && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 border border-amber-600/10 rounded-full bg-amber-600/5 text-amber-600 font-bold">
                          <Flame className="w-2.5 h-2.5 fill-current" />
                          Combo: {q.streak}x
                        </span>
                      )}
                    </div>

                    {/* Quest Title */}
                    <h3 className={`text-xs sm:text-[13.5px] font-semibold tracking-tight text-[var(--text-main)] leading-snug ${
                      isCompleted ? 'line-through' : ''
                    }`}>
                      {q.title}
                    </h3>

                    {/* Boss / Project subtasks */}
                    {q.type === 'boss' && (
                      <div className="space-y-3 pt-2">
                        <div className="flex justify-between items-center text-[10px] font-semibold text-[var(--text-muted)]">
                          <span className="font-bold text-[var(--text-main)]">
                            📂 TARGET: {q.bossName}
                          </span>
                          <span className="font-mono">{100 - q.bossHp}% Selesai</span>
                        </div>
                        <div className="w-full h-1 bg-stone-200 rounded-full overflow-hidden dark:bg-stone-950">
                          <div 
                            className="h-full bg-stone-500 rounded-full transition-all duration-300 dark:bg-stone-400"
                            style={{ width: `${100 - q.bossHp}%` }}
                          />
                        </div>

                        {/* Collapsed layers triggers */}
                        <button
                          onClick={() => setExpandedBossId(expandedBossId === q.id ? null : q.id)}
                          className="flex items-center gap-1 text-[9px] font-bold py-1 text-stone-400 hover:text-stone-700 transition-colors uppercase tracking-wider"
                        >
                          {expandedBossId === q.id ? (
                            <>Sembunyikan Tahapan <ChevronUp className="w-3 h-3" /></>
                          ) : (
                            <>Tampilkan Tahapan ({q.subtasks.filter(s=>s.completed).length}/{q.subtasks.length}) <ChevronDown className="w-3 h-3" /></>
                          )}
                        </button>

                        {/* Subtasks lists */}
                        {expandedBossId === q.id && q.subtasks && (
                          <div className="pl-3.5 mt-2 space-y-2 border-l border-stone-200 dark:border-stone-850 animate-fade-in">
                            {q.subtasks.map((sub) => (
                              <div key={sub.id} className="flex items-center gap-2.5 text-xs">
                                <button
                                  type="button"
                                  onClick={() => toggleBossSubtask(q.id, sub.id)}
                                  className={`w-4 h-4 border rounded-md flex items-center justify-center transition-all ${
                                    sub.completed
                                      ? 'bg-stone-900 border-stone-900 text-white dark:bg-stone-200 dark:border-stone-200 dark:text-stone-900'
                                      : 'border-stone-200 hover:border-stone-400 dark:border-stone-800 dark:hover:border-stone-750'
                                  }`}
                                >
                                  {sub.completed && <Check className="w-3 h-3 stroke-[3]" />}
                                </button>
                                <span className={`text-[11px] font-medium ${sub.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-main)]'}`}>
                                  {sub.title}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2 shrink-0 items-center">
                    {!isCompleted && q.type !== 'boss' && (
                      <button
                        onClick={() => completeQuest(q.id)}
                        className="p-2 border border-[var(--border-card)] bg-[var(--bg-input)] hover:bg-[var(--bg-secondary)] text-[var(--text-main)] rounded-xl flex items-center justify-center hover:scale-102 transition-all"
                        title="Tandai Selesai"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    )}

                    <button
                      onClick={() => deleteQuest(q.id)}
                      className="p-2 border border-stone-100 rounded-xl hover:border-rose-200 hover:text-rose-600 bg-stone-50/40 text-stone-400 transition-all dark:border-stone-800 dark:bg-stone-950/20 dark:text-stone-500"
                      title="Hapus Quest"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
