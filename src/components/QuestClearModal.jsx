import { useEffect, useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Shield, Trophy, CheckSquare } from 'lucide-react';

export default function QuestClearModal() {
  const { activeSlash } = useGameState();
  const [particles, setParticles] = useState([]);

  // Generate explosive particles for levelups or boss defeats (using elegant gold/sand tones)
  useEffect(() => {
    if (activeSlash === 'levelup' || activeSlash === 'boss_defeat') {
      const newParticles = Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        x: `${(Math.random() - 0.5) * 280}px`,
        y: `${(Math.random() - 0.7) * 280}px`,
        size: Math.random() * 6 + 3,
        color: activeSlash === 'boss_defeat' ? '#bca380' : '#d9c3a3', // gold colors
        delay: Math.random() * 0.2
      }));
      const timer = setTimeout(() => {
        setParticles(newParticles);
      }, 0);
      return () => clearTimeout(timer);
    } else {
      setParticles([]);
    }
  }, [activeSlash]);

  if (!activeSlash) return null;

  const isQuestClear = activeSlash === 'slash' || activeSlash === 'magic';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none select-none overflow-hidden">
      {/* Soft dark overlay */}
      <div className="absolute inset-0 bg-[#121110]/50 backdrop-blur-[4px] animate-fade-in pointer-events-none" />

      {/* ⚔️ SWORD SLASH EFFECT ⚔️ */}
      {isQuestClear && (
        <>
          {/* Main Diagonal Slash Line */}
          <div className="absolute top-1/2 left-1/2 w-[150vw] h-[6px] bg-gradient-to-r from-transparent via-white to-transparent opacity-0 -translate-x-1/2 -translate-y-1/2 rotate-[-25deg] shadow-[0_0_35px_15px_rgba(197,168,128,0.95)] animate-slash-glow pointer-events-none z-10" />

          {/* Golden sparks spraying from the cut */}
          <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-[#c5a880] rounded-full animate-slash-spark-1 blur-[1px] z-10" />
          <div className="absolute top-1/2 left-1/2 w-3.5 h-3.5 bg-[#f5f2eb] rounded-full animate-slash-spark-2 blur-[1.5px] z-10" />
          <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-[#eedac2] rounded-full animate-slash-spark-1 delay-75 blur-[1px] z-10" />
          <div className="absolute top-1/2 left-1/2 w-2.5 h-2.5 bg-white rounded-full animate-slash-spark-2 delay-100 blur-[0.5px] z-10" />
        </>
      )}

      {/* 📜 ELEGANT QUEST CLEAR POPUP 📜 */}
      {isQuestClear && (
        <div className="absolute flex flex-col items-center justify-center animate-modal-reveal pointer-events-auto">
          <div className="px-12 py-8 bg-[#faf6f0] border border-[#c5a880] rounded-2xl shadow-[0_20px_50px_rgba(43,39,36,0.15)] text-center max-w-sm dark:bg-[#1d1c1a] dark:border-[#d9c3a3] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="w-14 h-14 rounded-full bg-white dark:bg-[#2e2c2a] flex items-center justify-center mx-auto mb-4 border border-[#c5a880]/30 shadow-inner">
              <CheckSquare className="text-[#bca380] dark:text-[#d9c3a3] w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-base font-bold text-[#2b2724] dark:text-stone-50 flex items-center justify-center gap-2 font-display uppercase tracking-widest">
              QUEST COMPLETED
            </h2>
            <div className="w-16 h-[1.5px] bg-[#c5a880]/40 mx-auto my-3" />
            <p className="text-[10.5px] text-[#827870] dark:text-stone-400 font-bold uppercase tracking-widest font-sans">
              Tugas Berhasil Diselesaikan!
            </p>
          </div>
        </div>
      )}

      {/* 🎉 LEVEL UP POPUP 🎉 */}
      {activeSlash === 'levelup' && (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          {/* Particle Explosion */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute w-3.5 h-3.5 rounded-full animate-ping"
              style={{
                backgroundColor: p.color,
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: 'translate(-50%, -50%)',
                animation: 'particle-explode 1.4s ease-out forwards',
                animationDelay: `${p.delay}s`,
                '--x': p.x,
                '--y': p.y
              }}
            />
          ))}

          <div className="absolute flex flex-col items-center justify-center animate-modal-reveal pointer-events-auto">
            <div className="p-10 text-center max-w-sm bg-[#faf6f0] border border-[#c5a880] shadow-[0_20px_50px_rgba(43,39,36,0.15)] rounded-2xl dark:bg-[#1d1c1a] dark:border-[#d9c3a3] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="w-16 h-16 rounded-full bg-white dark:bg-[#2e2c2a] flex items-center justify-center mx-auto mb-4 border border-[#c5a880]/30 shadow-inner">
                <Trophy className="w-7 h-7 text-[#bca380] dark:text-[#d9c3a3] animate-bounce" />
              </div>
              <h1 className="text-xl font-bold tracking-widest text-[#2b2724] dark:text-stone-50 uppercase font-display">
                LEVEL UP!
              </h1>
              <div className="w-16 h-[1.5px] bg-[#c5a880]/40 mx-auto my-3" />
              <p className="text-[11px] mt-2 text-[#827870] dark:text-stone-400 uppercase tracking-widest font-bold font-sans">
                Kemampuan Karakter Anda Meningkat! HP Terisi Penuh!
              </p>
              <div className="mt-4 flex justify-center gap-4 text-[9px] font-bold uppercase tracking-wider">
                <span className="px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-stone-700 dark:bg-stone-900 dark:border-stone-800 dark:text-stone-300">
                  +Atribut Otomatis Ditambahkan
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ⚔️ EPIC BOSS DEFEATED POPUP ⚔️ */}
      {activeSlash === 'boss_defeat' && (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          {/* Custom Particle Shower */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-none animate-ping"
              style={{
                backgroundColor: p.color,
                width: `${p.size * 1.3}px`,
                height: `${p.size * 1.3}px`,
                transform: 'translate(-50%, -50%)',
                animation: 'particle-explode 1.6s ease-out forwards',
                animationDelay: `${p.delay}s`,
                '--x': p.x,
                '--y': p.y
              }}
            />
          ))}

          <div className="absolute flex flex-col items-center justify-center animate-modal-reveal pointer-events-auto">
            <div className="p-10 text-center max-w-sm bg-[#faf6f0] border border-[#c5a880] shadow-[0_20px_50px_rgba(43,39,36,0.15)] rounded-2xl dark:bg-[#1d1c1a] dark:border-[#d9c3a3] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="w-16 h-16 rounded-full bg-white dark:bg-[#2e2c2a] flex items-center justify-center mx-auto mb-4 border border-[#c5a880]/30 shadow-inner">
                <Shield className="w-7 h-7 text-[#bca380] dark:text-[#d9c3a3] animate-pulse" />
              </div>
              <h1 className="text-lg font-bold tracking-widest text-[#2b2724] dark:text-stone-50 uppercase font-display">
                GOAL ACHIEVED!
              </h1>
              <div className="w-16 h-[1.5px] bg-[#c5a880]/40 mx-auto my-3" />
              <p className="text-[11px] font-bold mt-2 text-[#827870] dark:text-stone-400 uppercase tracking-widest font-sans">
                Proyek Besar Selesai. Pengalaman (XP) & Emas Berhasil Diperoleh!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
