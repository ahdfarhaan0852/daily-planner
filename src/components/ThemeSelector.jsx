import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Eye, EyeOff, Check, Sliders, Sun, Moon, Trash2 } from 'lucide-react';

export default function ThemeSelector() {
  const { 
    theme, setTheme, 
    layout, setLayout, 
    customTags, updateTag,
    resetAllData
  } = useGameState();

  const [isOpen, setIsOpen] = useState(false);
  const [tagEdits, setTagEdits] = useState({ ...customTags });

  const togglePanel = (panelName) => {
    setLayout(prev => ({
      ...prev,
      [panelName]: !prev[panelName]
    }));
  };

  const handleSaveTag = (key) => {
    updateTag(key, tagEdits[key]);
  };

  return (
    <div className={`p-8 md:p-10 transition-all duration-350 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        
        {/* Toggle Mode */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Mode Visual:</span>
          <div className="flex bg-stone-100 p-1 rounded-xl border border-stone-200/40 dark:bg-stone-950 dark:border-stone-800/40">
            <button
              onClick={() => setTheme('light')}
              className={`px-4 py-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all uppercase tracking-wider ${
                theme === 'light'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-500 hover:text-stone-300'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light Mode
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`px-4 py-2 rounded-lg flex items-center gap-1.5 text-xs font-semibold transition-all uppercase tracking-wider ${
                theme === 'dark'
                  ? 'bg-stone-800 text-stone-100 shadow-sm'
                  : 'text-stone-500 hover:text-stone-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark Mode
            </button>
          </div>
        </div>

        {/* Configuration & Reset buttons */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs font-semibold border border-stone-250 hover:bg-stone-50 transition-colors uppercase tracking-wider dark:border-stone-800 dark:hover:bg-stone-900 dark:text-stone-300"
          >
            <Sliders className="w-3.5 h-3.5 text-stone-400" />
            {isOpen ? 'Sembunyikan Pengaturan' : 'Atur Tampilan Halaman'}
          </button>

          <button
            onClick={() => {
              if (window.confirm("Apakah Anda yakin ingin mereset seluruh data dari 0? Tindakan ini akan menghapus semua kemajuan lokal dan keluar dari akun.")) {
                resetAllData();
              }
            }}
            className="py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs font-semibold border border-rose-200 bg-rose-50/50 hover:bg-rose-50 text-rose-600 hover:text-rose-700 transition-colors uppercase tracking-wider dark:border-rose-950/40 dark:bg-rose-950/10 dark:text-rose-400 dark:hover:bg-rose-950/20"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Reset Data
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-6 pt-6 border-t border-stone-200/80 dark:border-stone-800/60 grid grid-cols-1 md:grid-cols-2 gap-8 text-left text-xs">
          
          {/* Widgets Toggle */}
          <div className="space-y-4">
            <h4 className="text-[10px] text-stone-400 uppercase tracking-wider font-bold">
              ⚙️ WIDGET TAMPILAN HALAMAN
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { key: 'showCharacter', label: 'Profil Hero' },
                { key: 'showStats', label: 'Atribut / Stat' },
                { key: 'showPet', label: 'Peliharaan Pet' },
                { key: 'showShop', label: 'Toko Hadiah' }
              ].map((panel) => (
                <button
                  key={panel.key}
                  onClick={() => togglePanel(panel.key)}
                  className={`p-3 flex items-center justify-between text-[11px] font-semibold border rounded-xl transition-all ${
                    layout[panel.key]
                      ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-200 dark:text-stone-900 dark:border-stone-200'
                      : 'bg-transparent border-stone-200 text-stone-450 dark:border-stone-850 dark:text-stone-600'
                  }`}
                >
                  <span>{panel.label}</span>
                  {layout[panel.key] ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Category Tag Renaming */}
          <div className="space-y-4">
            <h4 className="text-[10px] text-stone-400 uppercase tracking-wider font-bold">
              🏷️ KUSTOMISASI NAMA KATEGORI TUGAS
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'physical', label: '💪 Fisik / Olahraga' },
                { key: 'intellectual', label: '🔮 Belajar / Studi' },
                { key: 'work', label: '🏢 Tugas / Pekerjaan' },
                { key: 'chores', label: '🧹 Rutinitas Rumah' }
              ].map((item) => (
                <div key={item.key} className="flex gap-2 items-end">
                  <div className="flex-1">
                    <label className="block text-[9px] uppercase tracking-wider text-stone-400 font-bold mb-1">
                      {item.label}
                    </label>
                    <input
                      type="text"
                      value={tagEdits[item.key]}
                      onChange={(e) => setTagEdits(prev => ({ ...prev, [item.key]: e.target.value }))}
                      className="w-full p-2.5 text-[11px] border border-stone-200 bg-stone-50 rounded-lg focus:border-stone-400 focus:outline-none text-stone-700 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-200"
                    />
                  </div>
                  <button
                    onClick={() => handleSaveTag(item.key)}
                    className="p-2.5 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors text-stone-600 dark:border-stone-800 dark:hover:bg-stone-900 dark:text-stone-400"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
