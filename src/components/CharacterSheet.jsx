import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Heart, Award, Edit } from 'lucide-react';

export default function CharacterSheet() {
  const { 
    theme, 
    character, 
    shopItems,
    customizeAvatar,
    endDayReset
  } = useGameState();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(character.name);
  const [editClass, setEditClass] = useState(character.class);

  const handleSave = () => {
    customizeAvatar(editName, editClass);
    setIsEditing(false);
  };

  const getEquippedDetails = (slot) => {
    const itemId = character.equipped[slot];
    if (!itemId) return 'Kosong';
    const item = shopItems.find(i => i.id === itemId);
    return item ? item.name : 'Unknown';
  };

  const xpPercentage = Math.round((character.xp / character.xpNeeded) * 100);
  const hpPercentage = Math.round((character.hp / character.maxHp) * 100);

  const getClassAvatar = () => {
    switch (character.class) {
      case 'warrior':
        return {
          emoji: '🛡️',
          title: 'Warrior (Gym & Olahraga)',
          color: 'bg-stone-50 border-stone-200 dark:bg-stone-900 dark:border-stone-800',
          desc: 'EXP naik lebih cepat lewat tugas-tugas kebugaran fisik.'
        };
      case 'mage':
        return {
          emoji: '🔮',
          title: 'Mage (Membaca & Belajar)',
          color: 'bg-stone-50 border-stone-200 dark:bg-stone-900 dark:border-stone-800',
          desc: 'EXP naik lebih cepat lewat tugas belajar & membaca buku.'
        };
      case 'rogue':
        return {
          emoji: '🗡️',
          title: 'Rogue (Kebersihan & Rutinitas)',
          color: 'bg-stone-50 border-stone-200 dark:bg-stone-900 dark:border-stone-800',
          desc: 'EXP naik lebih cepat lewat penyelesaian rutinitas & tugas rumah.'
        };
      case 'hacker':
        return {
          emoji: '💻',
          title: 'Hacker (Coding & Kreatif)',
          color: 'bg-stone-50 border-stone-200 dark:bg-stone-900 dark:border-stone-800',
          desc: 'EXP naik lebih cepat lewat tugas coding, desain, & deep work.'
        };
      default:
        return {
          emoji: '🏃',
          title: 'Petualang Pemula',
          color: 'bg-stone-50 border-stone-200 dark:bg-stone-900 dark:border-stone-800',
          desc: 'Fokus pada penyelesaian kebiasaan harian secara konsisten.'
        };
    }
  };

  const classData = getClassAvatar();

  return (
    <div className={`p-8 md:p-10 space-y-8 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Profil Avatar Card */}
      <div className="flex justify-between items-start border-b border-stone-100 dark:border-stone-800/65 pb-6">
        {isEditing ? (
          <div className="w-full space-y-4">
            <div>
              <label className="block text-[10px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                Nama Karakter Anda
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                maxLength={20}
                className="w-full p-2.5 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-950 dark:border-stone-850 dark:text-stone-100 font-medium"
              />
            </div>

            <div>
              <label className="block text-[10px] text-stone-400 uppercase tracking-wider font-bold mb-1">
                Pilih Kelas Karakter
              </label>
              <select
                value={editClass}
                onChange={(e) => setEditClass(e.target.value)}
                className="w-full p-2.5 text-xs bg-stone-50 border border-stone-200 rounded-lg text-stone-700 dark:bg-stone-950 dark:border-stone-850 dark:text-stone-100 focus:outline-none"
              >
                <option value="warrior">🛡️ Warrior (Kebugaran Fisik / Gym)</option>
                <option value="mage">🔮 Mage (Membaca / Belajar / Riset)</option>
                <option value="rogue">🗡️ Rogue (Tugas Rumah / Rutinitas)</option>
                <option value="hacker">💻 Hacker (Coding / Mendesain / Nulis)</option>
              </select>
            </div>

            <button
              onClick={handleSave}
              className={`w-full py-2.5 text-xs font-bold uppercase ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              Simpan Perubahan
            </button>
          </div>
        ) : (
          <div className="w-full flex items-center gap-4">
            <div className={`w-14 h-14 flex items-center justify-center ${classData.color} rounded-2xl border text-2xl shrink-0 pet-bounce shadow-sm`}>
              {classData.emoji}
            </div>
            
            <div className="flex-1 text-left space-y-1 overflow-hidden">
              <h2 className="text-base font-bold tracking-tight text-stone-800 dark:text-stone-100 truncate font-sans">
                {character.name}
              </h2>
              <span className="inline-block text-[9px] tracking-wider font-bold uppercase text-stone-400">
                {classData.title}
              </span>
              <p className="text-[10px] text-stone-400 leading-snug">
                {classData.desc}
              </p>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="p-2 border border-stone-200 rounded-xl hover:bg-stone-50 text-stone-400 transition-colors dark:border-stone-800 dark:hover:bg-stone-900"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* HP & XP Bars (Thin, Pastel, Minimalist) */}
      <div className="space-y-5 text-left">
        {/* HP */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-bold text-stone-400 mb-1.5">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              KESEHATAN HERO (HP)
            </span>
            <span className="font-mono">
              {character.hp} / {character.maxHp}
            </span>
          </div>
          <div className="w-full h-1 bg-stone-150 rounded-full overflow-hidden dark:bg-stone-950">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${hpPercentage}%`, backgroundColor: 'var(--hp-bar)' }}
            />
          </div>
        </div>

        {/* XP */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-bold text-stone-400 mb-1.5">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <Award className="w-3.5 h-3.5 text-slate-400" />
              PROGRES PENGALAMAN (XP)
            </span>
            <span className="font-mono">
              {character.xp} / {character.xpNeeded} (LVL {character.level})
            </span>
          </div>
          <div className="w-full h-1 bg-stone-150 rounded-full overflow-hidden dark:bg-stone-950">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${xpPercentage}%`, backgroundColor: 'var(--xp-bar)' }}
            />
          </div>
        </div>
      </div>

      {/* Stats Ratings Grid (Sleek Thin Borders) */}
      <div className="border-t border-stone-100 dark:border-stone-800/65 pt-6">
        <h3 className="text-left text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-4">
          📊 NILAI ATRIBUT HERO
        </h3>
        <div className="grid grid-cols-2 gap-3 text-left">
          {[
            { key: 'str', label: 'STRENGTH', val: character.stats.str, color: 'text-stone-700 dark:text-stone-300', desc: 'Fisik & Olahraga' },
            { key: 'dex', label: 'DEXTERITY', val: character.stats.dex, color: 'text-stone-700 dark:text-stone-300', desc: 'Rutinitas & Kerja Harian' },
            { key: 'int', label: 'INTELLIGENCE', val: character.stats.int, color: 'text-stone-700 dark:text-stone-300', desc: 'Studi, Baca, Coding' },
            { key: 'con', label: 'CONSTITUTION', val: character.stats.con, color: 'text-stone-700 dark:text-stone-300', desc: 'Konsistensi Misi' }
          ].map((stat) => (
            <div key={stat.key} className="bg-stone-50/40 border border-stone-200/60 p-3.5 rounded-xl dark:bg-stone-950/20 dark:border-stone-850">
              <div className="flex justify-between items-center mb-1">
                <span className={`text-[9px] font-bold tracking-wider ${stat.color}`}>
                  {stat.label}
                </span>
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 font-mono">
                  {stat.val}
                </span>
              </div>
              <p className="text-[9px] text-stone-400 leading-none">{stat.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment Slots */}
      <div className="border-t border-stone-100 dark:border-stone-800/65 pt-6 text-left">
        <h3 className="text-left text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-4">
          🛡️ PERALATAN AKTIF
        </h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            { slot: 'weapon', label: '🗡️ Senjata' },
            { slot: 'head', label: '🪖 Kepala/Helm' },
            { slot: 'armor', label: '🥋 Armor/Baju' },
            { slot: 'boots', label: '👟 Sepatu' }
          ].map((item) => (
            <div key={item.slot} className="flex justify-between items-center bg-stone-50/40 p-3 border border-stone-200/60 rounded-xl dark:bg-stone-950/20 dark:border-stone-850">
              <span className="text-stone-400 uppercase tracking-wider text-[8px] font-bold">{item.label}</span>
              <span className="font-semibold text-[10px] truncate max-w-[80px] text-stone-700 dark:text-stone-300">
                {getEquippedDetails(item.slot)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Gold & Sleep Day */}
      <div className="border-t border-stone-100 dark:border-stone-800/65 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="text-left">
          <span className="text-[9px] text-stone-400 uppercase tracking-wider block font-bold">Koin Emas</span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-base">🪙</span>
            <span className="text-lg font-bold text-stone-900 dark:text-stone-100 font-mono">
              {character.gold}
            </span>
            <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">Koin</span>
          </div>
        </div>

        <button
          onClick={endDayReset}
          className="w-full sm:w-auto py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border border-stone-250 hover:bg-stone-50 transition-colors uppercase tracking-wider dark:border-stone-800 dark:hover:bg-stone-900 dark:text-stone-200"
          title="Klik di malam hari untuk reset kebiasaan harian. Hati-hati, kebiasaan yang bolong mengurangi HP!"
        >
          🌌 Akhiri Hari / Tidur
        </button>
      </div>

    </div>
  );
}
