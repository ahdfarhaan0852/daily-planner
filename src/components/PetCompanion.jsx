import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Star } from 'lucide-react';

export default function PetCompanion() {
  const { 
    theme, 
    pet, 
    customizePet,
    water,
    fertilizer,
    fruitProgress,
    hasFruit,
    currentNeed,
    waterPet,
    fertilizePet,
    harvestFruit
  } = useGameState();

  const [isEditing, setIsEditing] = useState(false);
  const [petName, setPetName] = useState(pet.name);

  const handleSave = () => {
    customizePet(petName);
    setIsEditing(false);
  };

  const getStageTitle = (xp) => {
    if (xp >= 1100) return { title: 'Blooming Zen Tree 🌸', label: 'Bunga Mekar Sempurna', desc: 'Puncak kedisiplinan Anda. Bonsai sakura Anda mekar sepenuhnya dengan energi kehidupan!' };
    if (xp >= 750) return { title: 'Budding Bonsai 🌸', label: 'Kuncup Bunga Sakura', desc: 'Cabang dipenuhi kuncup bunga merah muda. Tumbuhan hampir mekar!' };
    if (xp >= 500) return { title: 'Young Tree 🌳', label: 'Tumbuhan Rimbun & Subur', desc: 'Tumbuhan tumbuh lebat dan mulai menghasilkan Buah Zen Mistis saat dirawat!' };
    if (xp >= 350) return { title: 'Sapling 🌿', label: 'Pohon Kecil Bercabang', desc: 'Batang mulai bercabang dua. Struktur tumbuhan terbentuk kokoh.' };
    if (xp >= 220) return { title: 'First Leaves 🌱', label: 'Dua Daun Utama', desc: 'Dua helai daun pertama merekah lebar, menyerap cahaya usaha Anda.' };
    if (xp >= 120) return { title: 'Early Sprout 🌱', label: 'Tunas Hijau Muda', desc: 'Batang hijau kecil melengkung menembus tanah menuju cahaya.' };
    if (xp >= 50) return { title: 'Germinating Seed 🌱', label: 'Benih Mulai Bertunas', desc: 'Akar kecil menembus cangkang benih. Kehidupan baru dimulai!' };
    return { title: 'Seedling 🥚', label: 'Fase Benih Zen', desc: 'Benih tertidur di dalam tanah subur. Rawat dengan air & pupuk untuk membangunkannya.' };
  };

  const getEvolveProgress = (xp) => {
    if (xp >= 1100) return { percent: 100, next: 'MAX' };
    if (xp >= 750) return { percent: Math.round(((xp - 750) / 350) * 100), next: 1100 - xp };
    if (xp >= 500) return { percent: Math.round(((xp - 500) / 250) * 100), next: 750 - xp };
    if (xp >= 350) return { percent: Math.round(((xp - 350) / 150) * 100), next: 500 - xp };
    if (xp >= 220) return { percent: Math.round(((xp - 220) / 130) * 100), next: 350 - xp };
    if (xp >= 120) return { percent: Math.round(((xp - 120) / 100) * 100), next: 220 - xp };
    if (xp >= 50) return { percent: Math.round(((xp - 50) / 70) * 100), next: 120 - xp };
    return { percent: Math.round((xp / 50) * 100), next: 50 - xp };
  };

  const details = getStageTitle(pet.xp);
  const progressInfo = getEvolveProgress(pet.xp);

  const getPlantSVG = (xp) => {
    let stage = 1;
    if (xp >= 1100) stage = 8;
    else if (xp >= 750) stage = 7;
    else if (xp >= 500) stage = 6;
    else if (xp >= 350) stage = 5;
    else if (xp >= 220) stage = 4;
    else if (xp >= 120) stage = 3;
    else if (xp >= 50) stage = 2;

    const stemColor = theme === 'light' ? '#786d5f' : '#8c8070';
    const leafColor = theme === 'light' ? '#708a71' : '#a3b5a4';
    const blossomColor = '#bd7d6a'; // Terracotta rose
    const potColor = theme === 'light' ? '#eae6df' : '#262423';
    const soilColor = theme === 'light' ? '#9e9182' : '#3d3833';

    return (
      <svg viewBox="0 0 100 120" className="w-48 h-48 drop-shadow-sm overflow-visible animate-pulse duration-[5000ms]">
        {/* Pot */}
        <path d="M28 85 L72 85 L76 108 L24 108 Z" fill={potColor} stroke="var(--border-card)" strokeWidth="1" />
        <ellipse cx="50" cy="85" rx="22" ry="4" fill={soilColor} stroke="var(--border-card)" strokeWidth="0.8" />

        {/* Stage 1: Seed */}
        {stage === 1 && (
          <circle cx="50" cy="81" r="3" fill="#8a7e72" stroke="var(--border-card)" strokeWidth="0.5" className="animate-pulse" />
        )}

        {/* Stage 2: Germinated Seed */}
        {stage === 2 && (
          <g>
            <circle cx="48" cy="81" r="3" fill="#8a7e72" />
            <path d="M48 81 Q52 76 50 72" fill="none" stroke={leafColor} strokeWidth="1.5" strokeLinecap="round" />
          </g>
        )}

        {/* Stage 3: Early Sprout */}
        {stage >= 3 && (
          <path d="M50 85 Q50 70 48 58" fill="none" stroke={stemColor} strokeWidth="2.5" strokeLinecap="round" />
        )}
        {stage === 3 && (
          <path d="M48 58 Q43 55 42 59 Q45 62 48 58" fill={leafColor} />
        )}

        {/* Stage 4: First Leaves */}
        {stage >= 4 && (
          <g>
            <path d="M48 58 Q53 53 55 57 Q51 61 48 58" fill={leafColor} />
            <path d="M48 58 Q41 51 40 56 Q44 60 48 58" fill={leafColor} />
          </g>
        )}

        {/* Stage 5: Sapling */}
        {stage >= 5 && (
          <g>
            {/* Taller main stem */}
            <path d="M48 58 Q45 42 52 32" fill="none" stroke={stemColor} strokeWidth="2" strokeLinecap="round" />
            {/* Small branches */}
            <path d="M48 58 Q58 52 62 54" fill="none" stroke={stemColor} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M62 54 Q66 50 65 54 Q61 57 62 54" fill={leafColor} />

            <path d="M50 46 Q38 40 35 42" fill="none" stroke={stemColor} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M35 42 Q31 38 32 42 Q36 45 35 42" fill={leafColor} />
          </g>
        )}

        {/* Stage 6: Young Tree (rimbun) */}
        {stage >= 6 && (
          <g>
            {/* Branching */}
            <path d="M52 32 Q62 25 66 28" fill="none" stroke={stemColor} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M66 28 Q72 24 71 29 Q66 32 66 28" fill={leafColor} />
            
            <path d="M52 32 Q40 24 36 28" fill="none" stroke={stemColor} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M36 28 Q30 24 32 29 Q38 31 36 28" fill={leafColor} />

            <path d="M52 32 Q50 18 50 14" fill="none" stroke={stemColor} strokeWidth="2.0" strokeLinecap="round" />
            <path d="M50 14 Q45 8 50 6 Q55 8 50 14" fill={leafColor} />
          </g>
        )}

        {/* Stage 7: Budding Bonsai (Kuncup Bunga) */}
        {stage >= 7 && (
          <g>
            {/* Flower buds */}
            <circle cx="68" cy="26" r="2.5" fill={blossomColor} className="animate-pulse" />
            <circle cx="34" cy="26" r="2.5" fill={blossomColor} className="animate-pulse" />
            <circle cx="50" cy="10" r="2.5" fill={blossomColor} className="animate-pulse" />
            <circle cx="58" cy="40" r="2" fill={blossomColor} className="animate-pulse" />
          </g>
        )}

        {/* Stage 8: Blooming Tree */}
        {stage === 8 && (
          <g>
            {/* Fully bloomed petals */}
            <path d="M68 26 Q73 21 75 26 Q70 31 68 26 Z" fill={blossomColor} />
            <path d="M34 26 Q29 21 27 26 Q32 31 34 26 Z" fill={blossomColor} />
            <path d="M50 10 Q50 2 55 5 Q50 15 50 10 Z" fill={blossomColor} />
            
            {/* Floating sakura particles */}
            <circle cx="22" cy="40" r="1.5" fill={blossomColor} opacity="0.7" className="animate-bounce" />
            <circle cx="78" cy="55" r="1.2" fill={blossomColor} opacity="0.6" className="animate-pulse" />
            <circle cx="45" cy="5" r="1" fill={blossomColor} opacity="0.8" />
          </g>
        )}

        {/* Interactive Zen Fruit (Render if hasFruit is true, glowing and shaking) */}
        {hasFruit && (
          <g className="animate-bounce duration-700">
            {/* Glowing aura */}
            <circle cx="52" cy="32" r="7" fill="#bd7d6a" opacity="0.3" className="animate-ping" />
            {/* Fruit body */}
            <circle cx="52" cy="32" r="4.5" fill="#bd7d6a" stroke="var(--border-card)" strokeWidth="0.8" />
            {/* Leaf on fruit */}
            <path d="M52 27.5 Q55 25.5 54 27.5 Z" fill="#708a71" />
          </g>
        )}
      </svg>
    );
  };

  return (
    <div className={`p-8 md:p-10 space-y-6 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-stone-100 dark:border-stone-800/65 pb-4 text-left">
        {isEditing ? (
          <div className="flex items-center gap-2.5 w-full">
            <input
              type="text"
              value={petName}
              onChange={(e) => setPetName(e.target.value)}
              className="flex-1 p-2 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none text-stone-850 dark:bg-stone-950 dark:border-stone-850 dark:text-stone-100"
            />
            <button
              onClick={handleSave}
              className={`py-1.5 px-3.5 text-[10px] font-bold uppercase rounded-lg ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              Simpan
            </button>
          </div>
        ) : (
          <div className="flex justify-between items-center w-full">
            <div>
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block">
                Tumbuhan Zen Produktivitas
              </span>
              <h4 className="text-sm font-bold text-stone-800 dark:text-stone-150 font-sans">
                {pet.name}
              </h4>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="text-[10px] hover:text-stone-700 text-stone-450 transition-colors uppercase tracking-wider font-semibold dark:hover:text-stone-250"
            >
              [Ubah Nama]
            </button>
          </div>
        )}
      </div>

      {/* Visual Frame Card with dynamic SVG Plant */}
      <div className="flex flex-col items-center justify-center py-6 bg-stone-50/40 border border-stone-200/50 rounded-2xl relative overflow-hidden group dark:bg-stone-950/20 dark:border-stone-850">
        <div className="relative transform hover:scale-103 transition-transform duration-500">
          {getPlantSVG(pet.xp)}
        </div>

        <span className="px-3.5 py-1 mt-2.5 border border-stone-200 text-stone-500 bg-white rounded-full text-[9px] font-bold uppercase tracking-wider dark:border-stone-800 dark:text-stone-400 dark:bg-stone-950/40">
          {details.title}
        </span>
        
        <p className="text-[9px] text-stone-400 mt-1 uppercase font-bold tracking-wider font-mono">
          {details.label}
        </p>
      </div>

      {/* Attributes & Status indicators */}
      <div className="space-y-5 text-left text-xs">
        <p className="text-[10px] text-stone-400 leading-relaxed italic text-center px-4">
          "{details.desc}"
        </p>

        {/* Dynamic Need status */}
        <div className="flex justify-between items-center bg-stone-50/40 p-3 border border-stone-200/50 rounded-xl dark:bg-stone-950/15 dark:border-stone-850/60">
          <span className="text-[9px] text-stone-450 uppercase tracking-wider font-bold">KONDISI SAAT INI</span>
          <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
            currentNeed === 'water' 
              ? 'bg-stone-100 text-stone-700 dark:bg-stone-900 dark:text-stone-300 border border-stone-200/60 dark:border-stone-800' 
              : 'bg-stone-200/80 text-stone-800 dark:bg-stone-800 dark:text-stone-100 border border-stone-300/40 dark:border-stone-700'
          }`}>
            {currentNeed === 'water' ? '💧 Butuh Air Segar' : '🧫 Butuh Pupuk Organik'}
          </span>
        </div>

        {/* Water & Fertilizer Inventory displays */}
        <div className="grid grid-cols-2 gap-3.5">
          <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-3.5 rounded-xl text-center">
            <span className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Air Segar (Quest Fisik)</span>
            <div className="text-sm font-bold text-[var(--text-main)] mt-1 font-mono">
              💧 {water} Botol
            </div>
          </div>
          <div className="bg-[var(--bg-input)] border border-[var(--border-card)] p-3.5 rounded-xl text-center">
            <span className="text-[9px] text-[var(--text-muted)] font-bold uppercase tracking-wider block">Pupuk (Quest Otak)</span>
            <div className="text-sm font-bold text-[var(--text-main)] mt-1 font-mono">
              🧫 {fertilizer} Unit
            </div>
          </div>
        </div>

        {/* Fruit Maturation progress (Stage 6+ / Above 500 XP) */}
        {pet.xp >= 500 && (
          <div className="space-y-2 p-3.5 bg-stone-50/40 border border-stone-200/60 rounded-xl dark:bg-stone-950/15 dark:border-stone-850/60">
            <div className="flex justify-between items-center text-[9px] font-bold text-stone-450">
              <span className="uppercase tracking-wider flex items-center gap-1">
                🍎 PROGRES KEMATANGAN BUAH ZEN
              </span>
              <span className="font-mono">{fruitProgress}%</span>
            </div>
            <div className="w-full h-1 bg-stone-150 rounded-full overflow-hidden dark:bg-stone-950">
              <div 
                className="h-full rounded-full transition-all duration-500 bg-stone-550 dark:bg-stone-400"
                style={{ width: `${fruitProgress}%` }}
              />
            </div>
            <p className="text-[9px] text-stone-400 leading-snug">
              {hasFruit 
                ? '🍎 Buah Zen Mistis telah matang sempurna! Klik tombol panen untuk memetik kekuatan mistis.' 
                : 'Rawat tumbuhan Anda sesuai kebutuhannya untuk mempercepat kematangan buah.'
              }
            </p>
          </div>
        )}

        {/* Evolution progress bar */}
        <div>
          <div className="flex justify-between items-center text-[10px] font-bold text-stone-400 mb-1.5">
            <span className="flex items-center gap-1.5 uppercase tracking-wider">
              <Star className="w-3.5 h-3.5 text-yellow-500" />
              AKUMULASI PERTUMBUHAN (PET XP)
            </span>
            <span className="font-mono">
              {pet.xp} XP
            </span>
          </div>
          <div className="w-full h-1 bg-stone-150 rounded-full overflow-hidden dark:bg-stone-950">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{ 
                width: `${progressInfo.percent}%`,
                backgroundColor: 'var(--pet-bar)'
              }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-stone-400 font-bold font-mono mt-2 uppercase tracking-wider">
            <span>Fase Berikutnya</span>
            <span>{progressInfo.next !== 'MAX' ? `${progressInfo.next} XP lagi` : 'MAKSIMAL'}</span>
          </div>
        </div>
      </div>

      {/* Care Actions Buttons & Harvest */}
      <div className="border-t border-stone-100 dark:border-stone-800/65 pt-5 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            disabled={water <= 0}
            onClick={waterPet}
            className={`py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition-all ${
              water > 0
                ? 'border-stone-250 hover:bg-stone-50 text-stone-850 dark:border-stone-800 dark:hover:bg-stone-900 dark:text-stone-200'
                : 'opacity-40 cursor-not-allowed text-stone-400 border-stone-200'
            }`}
          >
            Siram Air 💧
          </button>
          <button
            disabled={fertilizer <= 0}
            onClick={fertilizePet}
            className={`py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold border transition-all ${
              fertilizer > 0
                ? 'border-stone-250 hover:bg-stone-50 text-stone-850 dark:border-stone-800 dark:hover:bg-stone-900 dark:text-stone-200'
                : 'opacity-40 cursor-not-allowed text-stone-400 border-stone-200'
            }`}
          >
            Beri Pupuk 🧫
          </button>
        </div>

        {/* Harvest Button (Displays only when fruit is ready) */}
        {hasFruit && (
          <button
            onClick={harvestFruit}
            className="w-full py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white bg-stone-900 border border-stone-900 hover:bg-stone-800 dark:bg-stone-200 dark:border-stone-200 dark:text-stone-900 dark:hover:bg-stone-100 animate-pulse"
          >
            Panen Buah Zen 🍎
          </button>
        )}
      </div>

    </div>
  );
}
