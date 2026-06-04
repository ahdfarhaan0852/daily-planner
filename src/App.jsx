import { useState, useEffect, useRef } from 'react';
import { GameStateProvider, useGameState } from './context/GameStateContext';
import CharacterSheet from './components/CharacterSheet';
import QuestBoard from './components/QuestBoard';
import PetCompanion from './components/PetCompanion';
import RewardShop from './components/RewardShop';
import ThemeSelector from './components/ThemeSelector';
import QuestClearModal from './components/QuestClearModal';
import ActivityGraph from './components/ActivityGraph';
import FinancePlanner from './components/FinancePlanner';
import BulkPlanner from './components/BulkPlanner';
import AuthView from './components/AuthView';
import { Compass, Cloud, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// ScrollReveal Wrapper Component using motion
function ScrollReveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.8,
        delay: delay,
        ease: [0.16, 1, 0.3, 1]
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Dashboard() {
  const { 
    theme, 
    layout, 
    floatingTexts, 
    character,
    user,
    migrateLocalDataToCloud
  } = useGameState();

  const [currentPage, setCurrentPage] = useState(() => localStorage.getItem('sq_current_page') || 'daily');
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('sq_current_page', currentPage);
  }, [currentPage]);

  const checkLocalDataExists = () => {
    return !!(
      localStorage.getItem('sq_quests') || 
      localStorage.getItem('sq_character') || 
      localStorage.getItem('sq_finance_transactions') ||
      localStorage.getItem('sq_fitness_plan_v3')
    );
  };

  const [mousePos, setMousePos] = useState({ x: -1000, y: -1000 });

  // Tracking mouse movement for background ambient lighting
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-500 relative overflow-hidden ${
      theme === 'light' ? 'theme-light text-slate-800' : 'theme-dark dark text-stone-100'
    }`}>
      
      {/* Background ambient cursor aura glow */}
      <div 
        className="cursor-aura hidden md:block" 
        style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }} 
      />

      {/* Floating background ambient blobs */}
      <div className="blob-container">
        <div className="ambient-blob blob-1" />
        <div className="ambient-blob blob-2" />
        <div className="ambient-blob blob-3" />
      </div>

      {/* Floating Loot / Notifications */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {floatingTexts.map((txt) => {
          let floatStyle = 'text-stone-700 dark:text-stone-300 font-medium';
          if (txt.type === 'xp') floatStyle = 'text-slate-600 dark:text-stone-400 font-bold';
          if (txt.type === 'damage') floatStyle = 'text-stone-800 dark:text-stone-200 font-black';
          if (txt.type === 'combo') floatStyle = 'text-stone-700 dark:text-stone-300 font-bold';
          if (txt.type === 'levelup') floatStyle = 'text-stone-850 dark:text-stone-100 font-extrabold text-sm tracking-widest';
          if (txt.type === 'pet') floatStyle = 'text-stone-600 dark:text-stone-300 font-semibold';
          if (txt.type === 'system') floatStyle = 'text-stone-500 dark:text-stone-450 font-medium';
          
          return (
            <div
              key={txt.id}
              className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 loot-text text-[11px] z-50 tracking-wider uppercase bg-white/90 border border-stone-200 px-3 py-1.5 rounded-full shadow-sm dark:bg-stone-900/90 dark:border-stone-800 ${floatStyle}`}
            >
              {txt.text}
            </div>
          );
        })}
      </div>

      {/* Premium Minimalist Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="py-8 px-6 md:px-12 mb-10 border-b border-stone-200 bg-white/60 dark:border-stone-800/40 dark:bg-stone-950/20 backdrop-blur-md transition-colors duration-500 z-10 relative"
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center dark:bg-stone-900">
              <Compass className="w-5 h-5 text-stone-600 dark:text-stone-400" />
            </div>
            <div className="text-left">
              <h1 className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50 font-sans">
                SWOLEQUEST
              </h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-550 leading-none mt-1 dark:text-stone-400">
                ELEGANT HABITS & DAILY PLANNER
              </p>
            </div>
          </div>

          {/* Interactive Navigation Switcher */}
          <div className="flex gap-1 bg-stone-100/80 p-1 border border-stone-200/50 rounded-xl dark:bg-stone-900/60 dark:border-stone-850 w-full sm:w-auto justify-center">
            <button
              onClick={() => setCurrentPage('daily')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-lg transition-all duration-300 flex items-center justify-center gap-1 sm:gap-1.5 ${
                currentPage === 'daily'
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-450 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
            >
              🗓️ DAILY PLANNER
            </button>
            <button
              onClick={() => setCurrentPage('bulk')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-lg transition-all duration-300 flex items-center justify-center gap-1 sm:gap-1.5 ${
                currentPage === 'bulk'
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-450 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
            >
              🏆 FITNESS<span className="hidden sm:inline"> MASTER</span> PLAN
            </button>
          </div>

          {/* Quick HUD Metrics (Minimalist style) */}
          <div className="flex items-center gap-3 text-xs font-medium">
            <button
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200/60 rounded-xl hover:bg-stone-105/10 dark:bg-stone-900/30 dark:border-stone-850 dark:hover:bg-stone-900/60 transition-all font-semibold shadow-sm hover:shadow"
            >
              {user ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-550 animate-pulse" />
                  <span className="text-[9px] text-stone-500 uppercase tracking-wider font-bold dark:text-stone-400">CLOUD SYNCED</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-550" />
                  <span className="text-[9px] text-stone-500 uppercase tracking-wider font-bold dark:text-stone-400">CONNECT CLOUD</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200/60 rounded-xl dark:bg-stone-900/30 dark:border-stone-850">
              <span className="text-[9px] text-stone-500 uppercase tracking-wider font-bold dark:text-stone-400">LEVEL</span>
              <span className="text-stone-800 dark:text-stone-100 font-semibold">
                {character.level}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200/60 rounded-xl dark:bg-stone-900/30 dark:border-stone-850">
              <span className="text-[9px] text-stone-500 uppercase tracking-wider font-bold dark:text-stone-400">GOLD</span>
              <span className="text-stone-850 dark:text-stone-100 font-semibold">
                🪙 {character.gold}
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-stone-50 border border-stone-200/60 rounded-xl dark:bg-stone-900/30 dark:border-stone-850">
              <span className="text-[9px] text-stone-500 uppercase tracking-wider font-bold dark:text-stone-400">CLASS</span>
              <span className="text-stone-700 dark:text-stone-300 font-bold uppercase tracking-wider">
                {character.class}
              </span>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Grid HUD Layout (Spacious spacing) */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 space-y-10 relative z-10">
        
        {/* Settings Drawer Panel */}
        <ScrollReveal delay={0}>
          <section aria-label="Pengaturan Tampilan">
            <ThemeSelector />
          </section>
        </ScrollReveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {currentPage === 'daily' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                
                {/* COLUMN 1: Sidebar Profile, Pet, and Shop (Left Column - 4 cols wide) */}
                <div className="lg:col-span-4 space-y-10">
                  {layout.showCharacter && (
                    <section aria-label="Profil Hero">
                      <CharacterSheet />
                    </section>
                  )}

                  {layout.showPet && (
                    <section aria-label="Peliharaan Digital">
                      <PetCompanion />
                    </section>
                  )}

                  {layout.showShop && (
                    <section aria-label="Toko Hadiah">
                      <RewardShop />
                    </section>
                  )}
                </div>

                {/* COLUMN 2: Quests Logs Board & Finance ledger (Right Column - 8 cols wide) */}
                <div className="lg:col-span-8 space-y-10 w-full min-w-0 overflow-hidden">
                  <section aria-label="Keaktifan Produktivitas">
                    <ActivityGraph />
                  </section>

                  <section aria-label="Quest Log">
                    <QuestBoard />
                  </section>

                  <section aria-label="Keuangan Treasury">
                    <FinancePlanner />
                  </section>
                </div>

              </div>
            ) : (
              <BulkPlanner />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Pop-up Slashing Modals */}
      <QuestClearModal />

      {/* Cloud Auth Dialog Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-stone-950/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-850 shadow-2xl rounded-2xl overflow-hidden z-10"
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-750 dark:hover:text-stone-200 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>
              
              <AuthView 
                user={user}
                onAuthSuccess={(u) => {
                  if (u) {
                    setTimeout(() => setShowAuthModal(false), 1500);
                  }
                }}
                onMigrateData={migrateLocalDataToCloud}
                localDataExists={checkLocalDataExists()}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <GameStateProvider>
      <Dashboard />
    </GameStateProvider>
  );
}
