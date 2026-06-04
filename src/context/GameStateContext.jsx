/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const GameStateContext = createContext();

const DEFAULT_SHOP_ITEMS = [
  // Muted/Minimalist Gear & Potions
  { id: 'item_sword', name: 'Iron Dumbbell Sword', type: 'weapon', statBoost: { str: 5 }, cost: 80, theme: 'fantasy', description: 'Meningkatkan Kekuatan Atribut Fisik (+5 Str)' },
  { id: 'item_robe', name: 'Sorcerer Protein Robe', type: 'armor', statBoost: { int: 5 }, cost: 90, theme: 'fantasy', description: 'Meningkatkan Atribut Fokus/Kognitif (+5 Int)' },
  { id: 'item_boots', name: 'Swift Elven Sneakers', type: 'boots', statBoost: { dex: 5 }, cost: 75, theme: 'fantasy', description: 'Meningkatkan Atribut Kecepatan Harian (+5 Dex)' },
  
  { id: 'item_visor', name: 'Tactical Cybernetic Visor', type: 'head', statBoost: { int: 4, dex: 2 }, cost: 95, theme: 'cyber', description: 'Meningkatkan Atribut Fokus Mental (+4 Int, +2 Dex)' },
  { id: 'item_arm', name: 'Titanium Bionic Gym-Arm', type: 'weapon', statBoost: { str: 6 }, cost: 110, theme: 'cyber', description: 'Meningkatkan Atribut Angkat Beban (+6 Str)' },
  { id: 'item_boots_cyber', name: 'Magnetic Hover Boots', type: 'boots', statBoost: { dex: 4, con: 2 }, cost: 85, theme: 'cyber', description: 'Mengurangi Friksi Kelelahan Harian (+4 Dex, +2 Con)' },

  // Potions/Consumables
  { id: 'potion_hp', name: 'Health Elixir (30 HP)', type: 'consumable', heal: 30, cost: 20, theme: 'fantasy', description: 'Suplemen pemulihan kesehatan instan. Memulihkan 30 HP.' },
  { id: 'soda_cyber', name: 'Hyper-Charged Nano Soda (45 HP)', type: 'consumable', heal: 45, cost: 30, theme: 'cyber', description: 'Minuman elektrolit pemulih stamina. Memulihkan 45 HP.' },
  { id: 'pet_treat', name: 'Zest-Tree Nectar (25 Satiety)', type: 'pet_food', happiness: 25, cost: 15, theme: 'all', description: 'Nutrisi organik terkonsentrasi untuk Tumbuhan Zen Anda. Kebahagiaan +25.' }
];

const INITIAL_CHARACTER = {
  name: 'Swole Adventurer',
  class: 'warrior', // warrior, mage, rogue, hacker
  level: 1,
  xp: 0,
  xpNeeded: 100,
  hp: 100,
  maxHp: 100,
  gold: 80,
  stats: { str: 10, dex: 10, int: 10, con: 10 },
  equipped: { weapon: null, head: null, armor: null, boots: null }
};

const INITIAL_QUESTS = [
  {
    id: 'q_demo_1',
    title: 'Lari pagi santai 5 KM',
    type: 'daily',
    difficulty: 'expert',
    completed: false,
    streak: 3,
    category: 'physical',
    lastCompleted: null
  },
  {
    id: 'q_demo_2',
    title: 'Belajar coding React 30 menit',
    type: 'daily',
    difficulty: 'adept',
    completed: false,
    streak: 1,
    category: 'intellectual',
    lastCompleted: null
  },
  {
    id: 'q_demo_3',
    title: 'Cuci piring kotor di dapur',
    type: 'todo',
    difficulty: 'casual',
    completed: false,
    category: 'chores'
  },
  {
    id: 'q_demo_4',
    title: 'Pecah PR Deadlift 120 KG / Proyek MVP Selesai',
    type: 'boss',
    difficulty: 'grandmaster',
    completed: false,
    category: 'work',
    bossName: 'The Final Deadline Beast',
    bossHp: 100,
    bossMaxHp: 100,
    subtasks: [
      { id: 'sub_1', title: 'Rencana kerja disetujui', completed: true },
      { id: 'sub_2', title: 'Coding dasar fungsionalitas', completed: false },
      { id: 'sub_3', title: 'Pengujian integrasi donut chart', completed: false },
      { id: 'sub_4', title: 'Deploy ke staging server', completed: false }
    ]
  }
];

const INITIAL_REWARDS = [
  { id: 'rew_1', name: 'Cheat Meal: Porsi Kopi & Donat', cost: 60, type: 'custom', description: 'Hadiah santai dunia nyata' },
  { id: 'rew_2', name: 'Tonton 1 Episode Series / Anime', cost: 40, type: 'custom', description: 'Hadiah hiburan dunia nyata' },
  { id: 'rew_3', name: 'Bermain Game PC / Konsol 1 Jam', cost: 50, type: 'custom', description: 'Hadiah me-time bebas bersalah' }
];

const INITIAL_FINANCE_TRANSACTIONS = [
  { id: 't1', description: 'Uang Saku Gym', amount: 800000, type: 'income', category: 'savings' },
  { id: 't2', description: 'Beli Whey Protein Powder', amount: 350000, type: 'expense', category: 'needs' },
  { id: 't3', description: 'Beli Kopi Susu', amount: 50000, type: 'expense', category: 'wants' }
];

const INITIAL_FINANCE_GOALS = [
  { id: 'fg1', name: 'Sabuk Angkat Beban SBD', targetAmount: 2500000, currentSaved: 500000, completed: false }
];

const INITIAL_ACTIVITY_LOG = {};

export const GameStateProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('sq_theme') || 'light');
  const [character, setCharacter] = useState(() => {
    const saved = localStorage.getItem('sq_character');
    return saved ? JSON.parse(saved) : INITIAL_CHARACTER;
  });
  const [quests, setQuests] = useState(() => {
    const saved = localStorage.getItem('sq_quests');
    return saved ? JSON.parse(saved) : INITIAL_QUESTS;
  });
  const [customRewards, setCustomRewards] = useState(() => {
    const saved = localStorage.getItem('sq_custom_rewards');
    return saved ? JSON.parse(saved) : INITIAL_REWARDS;
  });
  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('sq_inventory');
    return saved ? JSON.parse(saved) : [];
  });
  
  // Plant Pet Companion State (Exclusively Plant)
  const [pet, setPet] = useState(() => {
    const saved = localStorage.getItem('sq_pet');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...parsed, type: 'plant' }; // Force to plant
    }
    return {
      name: 'Bonsai Zen',
      stage: 'egg', // Egg/Seed stage, handled visually
      xp: 0,
      happiness: 70,
      type: 'plant'
    };
  });
  
  const [financeTransactions, setFinanceTransactions] = useState(() => {
    const saved = localStorage.getItem('sq_finance_transactions');
    return saved ? JSON.parse(saved) : INITIAL_FINANCE_TRANSACTIONS;
  });
  const [financeGoals, setFinanceGoals] = useState(() => {
    const saved = localStorage.getItem('sq_finance_goals');
    return saved ? JSON.parse(saved) : INITIAL_FINANCE_GOALS;
  });
  const [activityLog, setActivityLog] = useState(() => {
    const saved = localStorage.getItem('sq_activity_log');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOG;
  });
  
  const [customTags, setCustomTags] = useState(() => {
    const saved = localStorage.getItem('sq_custom_tags');
    return saved ? JSON.parse(saved) : {
      physical: 'Olah Raga',
      intellectual: 'Olah Otak',
      work: 'Olah Rumah',
      chores: 'Olah Diri'
    };
  });

  const [layout, setLayout] = useState(() => {
    const saved = localStorage.getItem('sq_layout');
    return saved ? JSON.parse(saved) : {
      showCharacter: true,
      showPet: true,
      showShop: true,
      showStats: true
    };
  });

  // Action/Animation Overlay State
  const [activeSlash, setActiveSlash] = useState(null); // 'slash' | 'magic' | 'levelup' | 'boss_defeat' | null
  const [floatingTexts, setFloatingTexts] = useState([]); // [{ id, text, type, x, y }]

  // Phase 2: Water & Fertilizer States
  const [water, setWater] = useState(() => {
    const saved = localStorage.getItem('sq_water');
    return saved ? parseInt(saved, 10) : 3;
  });
  const [fertilizer, setFertilizer] = useState(() => {
    const saved = localStorage.getItem('sq_fertilizer');
    return saved ? parseInt(saved, 10) : 3;
  });
  const [fruitProgress, setFruitProgress] = useState(() => {
    const saved = localStorage.getItem('sq_fruit_progress');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [hasFruit, setHasFruit] = useState(() => {
    const saved = localStorage.getItem('sq_has_fruit');
    return saved === 'true';
  });
  const [currentNeed, setCurrentNeed] = useState(() => {
    return localStorage.getItem('sq_current_need') || 'water';
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('sq_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('sq_character', JSON.stringify(character));
  }, [character]);

  useEffect(() => {
    localStorage.setItem('sq_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    localStorage.setItem('sq_custom_rewards', JSON.stringify(customRewards));
  }, [customRewards]);

  useEffect(() => {
    localStorage.setItem('sq_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('sq_pet', JSON.stringify(pet));
  }, [pet]);

  useEffect(() => {
    localStorage.setItem('sq_custom_tags', JSON.stringify(customTags));
  }, [customTags]);

  useEffect(() => {
    localStorage.setItem('sq_layout', JSON.stringify(layout));
  }, [layout]);

  useEffect(() => {
    localStorage.setItem('sq_finance_transactions', JSON.stringify(financeTransactions));
  }, [financeTransactions]);

  useEffect(() => {
    localStorage.setItem('sq_finance_goals', JSON.stringify(financeGoals));
  }, [financeGoals]);

  useEffect(() => {
    localStorage.setItem('sq_activity_log', JSON.stringify(activityLog));
  }, [activityLog]);

  useEffect(() => {
    localStorage.setItem('sq_water', water);
  }, [water]);

  useEffect(() => {
    localStorage.setItem('sq_fertilizer', fertilizer);
  }, [fertilizer]);

  useEffect(() => {
    localStorage.setItem('sq_fruit_progress', fruitProgress);
  }, [fruitProgress]);

  useEffect(() => {
    localStorage.setItem('sq_has_fruit', hasFruit);
  }, [hasFruit]);

  useEffect(() => {
    localStorage.setItem('sq_current_need', currentNeed);
  }, [currentNeed]);

  const [user, setUser] = useState(null);

  // Check auth state on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch data from Supabase when user logs in
  useEffect(() => {
    if (!user) return;

    const loadUserData = async () => {
      try {
        // 1. Fetch Profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setCharacter({
            name: profile.name,
            class: profile.class,
            level: profile.level,
            xp: profile.xp,
            xpNeeded: profile.xp_needed,
            hp: profile.hp,
            maxHp: profile.max_hp,
            gold: profile.gold,
            stats: profile.stats,
            equipped: profile.equipped
          });
          setInventory(profile.inventory || []);
          setPet({
            name: profile.pet_name,
            stage: profile.pet_stage,
            xp: profile.pet_xp,
            happiness: profile.pet_happiness,
            type: 'plant'
          });
          setWater(profile.water);
          setFertilizer(profile.fertilizer);
          setFruitProgress(profile.fruit_progress);
          setHasFruit(profile.has_fruit);
          setCurrentNeed(profile.current_need);
          setCustomTags(profile.custom_tags);
          setTheme(profile.theme);
        }

        // 2. Fetch Quests
        const { data: questsDB } = await supabase
          .from('quests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (questsDB) {
          setQuests(questsDB.map(q => ({
            id: q.id,
            title: q.title,
            type: q.type,
            difficulty: q.difficulty,
            completed: q.completed,
            streak: q.streak,
            lastCompleted: q.last_completed,
            category: q.category,
            bossName: q.boss_name,
            bossHp: q.boss_hp,
            bossMaxHp: q.boss_max_hp,
            subtasks: q.subtasks
          })));
        }

        // 3. Fetch Transactions
        const { data: txsDB } = await supabase
          .from('finance_transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (txsDB) {
          setFinanceTransactions(txsDB.map(t => ({
            id: t.id,
            description: t.description,
            amount: Number(t.amount),
            type: t.type,
            category: t.category,
            goalId: t.goal_id
          })));
        }

        // 4. Fetch Goals
        const { data: goalsDB } = await supabase
          .from('finance_goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (goalsDB) {
          setFinanceGoals(goalsDB.map(g => ({
            id: g.id,
            name: g.name,
            targetAmount: Number(g.target_amount),
            currentSaved: Number(g.current_saved),
            completed: g.completed
          })));
        }

        // 5. Fetch Custom Rewards
        const { data: rewardsDB } = await supabase
          .from('custom_rewards')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (rewardsDB) {
          setCustomRewards(rewardsDB.map(r => ({
            id: r.id,
            name: r.name,
            cost: r.cost,
            description: r.description,
            type: 'custom'
          })));
        }
      } catch (err) {
        console.error("Gagal memuat data dari cloud", err);
      }
    };

    loadUserData();
  }, [user]);

  // Debounced cloud profile upsert
  useEffect(() => {
    if (!user) return;
    
    const handler = setTimeout(async () => {
      try {
        await supabase
          .from('profiles')
          .upsert({
            id: user.id,
            name: character.name,
            class: character.class,
            level: character.level,
            xp: character.xp,
            xp_needed: character.xpNeeded,
            hp: character.hp,
            max_hp: character.maxHp,
            gold: character.gold,
            stats: character.stats,
            equipped: character.equipped,
            inventory: inventory,
            pet_name: pet.name,
            pet_stage: pet.stage,
            pet_xp: pet.xp,
            pet_happiness: pet.happiness,
            water: water,
            fertilizer: fertilizer,
            fruit_progress: fruitProgress,
            has_fruit: hasFruit,
            current_need: currentNeed,
            custom_tags: customTags,
            theme: theme
          });
      } catch (err) {
        console.error("Gagal save profile ke database", err);
      }
    }, 1000);

    return () => clearTimeout(handler);
  }, [user, character, inventory, pet, water, fertilizer, fruitProgress, hasFruit, currentNeed, customTags, theme]);

  // Migrate local storage to Supabase cloud database
  const migrateLocalDataToCloud = async (userId) => {
    try {
      await supabase.from('profiles').upsert({
        id: userId,
        name: character.name,
        class: character.class,
        level: character.level,
        xp: character.xp,
        xp_needed: character.xpNeeded,
        hp: character.hp,
        max_hp: character.maxHp,
        gold: character.gold,
        stats: character.stats,
        equipped: character.equipped,
        inventory: inventory,
        pet_name: pet.name,
        pet_stage: pet.stage,
        pet_xp: pet.xp,
        pet_happiness: pet.happiness,
        water: water,
        fertilizer: fertilizer,
        fruit_progress: fruitProgress,
        has_fruit: hasFruit,
        current_need: currentNeed,
        custom_tags: customTags,
        theme: theme
      });

      if (quests.length > 0) {
        const questData = quests.map(q => ({
          id: q.id,
          user_id: userId,
          title: q.title,
          type: q.type,
          difficulty: q.difficulty,
          completed: q.completed,
          streak: q.streak,
          last_completed: q.lastCompleted,
          category: q.category,
          boss_name: q.bossName,
          boss_hp: q.bossHp,
          boss_max_hp: q.bossMaxHp,
          subtasks: q.subtasks
        }));
        await supabase.from('quests').upsert(questData);
      }

      if (financeTransactions.length > 0) {
        const txData = financeTransactions.map(t => ({
          id: t.id,
          user_id: userId,
          description: t.description,
          amount: t.amount,
          type: t.type,
          category: t.category,
          goal_id: t.goalId
        }));
        await supabase.from('finance_transactions').upsert(txData);
      }

      if (financeGoals.length > 0) {
        const goalData = financeGoals.map(g => ({
          id: g.id,
          user_id: userId,
          name: g.name,
          target_amount: g.targetAmount,
          current_saved: g.currentSaved,
          completed: g.completed
        }));
        await supabase.from('finance_goals').upsert(goalData);
      }

      if (customRewards.length > 0) {
        const rewardData = customRewards.map(r => ({
          id: r.id,
          user_id: userId,
          name: r.name,
          cost: r.cost,
          description: r.description
        }));
        await supabase.from('custom_rewards').upsert(rewardData);
      }

      const savedFitness = localStorage.getItem('sq_fitness_plan_v3');
      if (savedFitness) {
        const parsed = JSON.parse(savedFitness);
        await supabase.from('fitness_plan').upsert({
          user_id: userId,
          phase: parsed.phase || 'bulk',
          start_weight: (parsed.startWeight !== undefined && parsed.startWeight !== null && parsed.startWeight !== '') ? Number(parsed.startWeight) : null,
          target_weight: (parsed.targetWeight !== undefined && parsed.targetWeight !== null && parsed.targetWeight !== '') ? Number(parsed.targetWeight) : null,
          duration: (parsed.duration !== undefined && parsed.duration !== null && parsed.duration !== '') ? Number(parsed.duration) : null,
          height: (parsed.height !== undefined && parsed.height !== null && parsed.height !== '') ? Number(parsed.height) : null,
          age: (parsed.age !== undefined && parsed.age !== null && parsed.age !== '') ? Number(parsed.age) : null,
          activity_level: (parsed.activityLevel !== undefined && parsed.activityLevel !== null && parsed.activityLevel !== '') ? Number(parsed.activityLevel) : 1.55,
          current_day: (parsed.currentDay !== undefined && parsed.currentDay !== null && parsed.currentDay !== '') ? Number(parsed.currentDay) : 1,
          pr_squat_all_time: (parsed.prSquatAllTime !== undefined && parsed.prSquatAllTime !== null && parsed.prSquatAllTime !== '') ? Number(parsed.prSquatAllTime) : null,
          pr_squat_recent: (parsed.prSquatRecent !== undefined && parsed.prSquatRecent !== null && parsed.prSquatRecent !== '') ? Number(parsed.prSquatRecent) : null,
          pr_bench_all_time: (parsed.prBenchAllTime !== undefined && parsed.prBenchAllTime !== null && parsed.prBenchAllTime !== '') ? Number(parsed.prBenchAllTime) : null,
          pr_bench_recent: (parsed.prBenchRecent !== undefined && parsed.prBenchRecent !== null && parsed.prBenchRecent !== '') ? Number(parsed.prBenchRecent) : null,
          pr_deadlift_all_time: (parsed.prDeadliftAllTime !== undefined && parsed.prDeadliftAllTime !== null && parsed.prDeadliftAllTime !== '') ? Number(parsed.prDeadliftAllTime) : null,
          pr_deadlift_recent: (parsed.prDeadliftRecent !== undefined && parsed.prDeadliftRecent !== null && parsed.prDeadliftRecent !== '') ? Number(parsed.prDeadliftRecent) : null,
          foods: parsed.foods || [],
          meals: parsed.meals || [],
          workouts: parsed.workouts || {}
        });

        if (parsed.weightLogs && parsed.weightLogs.length > 0) {
          const weightData = parsed.weightLogs.map(l => ({
            user_id: userId,
            day: l.day,
            weight: l.weight,
            date: l.date
          }));
          await supabase.from('weight_logs').upsert(weightData, { onConflict: 'user_id,day' });
        }

        if (parsed.volumeLogs && parsed.volumeLogs.length > 0) {
          const volumeData = parsed.volumeLogs.map(l => ({
            user_id: userId,
            day: l.day,
            volume: l.volume,
            date: l.date
          }));
          await supabase.from('volume_logs').upsert(volumeData, { onConflict: 'user_id,day' });
        }
      }

      addFloatingText('Data lokal disinkronkan ke Cloud!', 'levelup');
    } catch (err) {
      console.error("Gagal migrasi data ke cloud", err);
      addFloatingText('Gagal migrasi data', 'damage');
    }
  };

  // Add floating text notification
  const addFloatingText = (text, type = 'gold') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setFloatingTexts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== id));
    }, 1200);
  };

  // Phase 2: Automatic Quest Difficulty NLP Classifier
  const analyzeQuestDifficulty = (title) => {
    const t = title.toLowerCase();
    
    // Level 6: Grandmaster (Pencapaian Akbar / Pecah Rekor)
    if (
      t.includes('10 km') || t.includes('10km') || t.includes('15km') || t.includes('20km') || t.includes('marathon') || t.includes('half marathon') || t.includes('lari jauh') ||
      t.includes('personal record') || t.includes('pr deadlift') || t.includes('pr squat') || t.includes('pr bench') || t.includes('pecah pr') ||
      t.includes('1rm') || t.includes('1 rm') || t.includes('max load') || t.includes('max weight') ||
      t.includes('sidang') || t.includes('skripsi') || t.includes('thesis') || t.includes('final exam') || t.includes('ujian akhir') || t.includes('uas') ||
      t.includes('launch product') || t.includes('release app') || t.includes('hackathon') || t.includes('sertifikasi') || t.includes('certification') ||
      t.includes('boss') || t.includes('raksasa') || t.includes('chaos') || t.includes('grandmaster') || t.includes('mythic')
    ) {
      return 'grandmaster';
    }

    // Level 5: Master (Tantangan Tinggi / Berat)
    if (
      t.includes('lari 10') || t.includes('jogging 10') || t.includes('sepeda 20') || t.includes('heavy lift') || t.includes('angkat berat') || t.includes('powerlifting') ||
      t.includes('belajar 3 jam') || t.includes('study 3 hours') || t.includes('coding 3 jam') || t.includes('koding 3 jam') || t.includes('tugas besar') || t.includes('uts') || t.includes('ujian tengah semester') || t.includes('projek akhir') || t.includes('project akhir') ||
      t.includes('dekorasi ulang') || t.includes('pindahan') || t.includes('latihan intensif') || t.includes('master')
    ) {
      return 'master';
    }

    // Level 4: Expert (Spesialis / Tantangan Sedang-Tinggi)
    if (
      t.includes('5 km') || t.includes('5km') || t.includes('6km') || t.includes('7km') || t.includes('8km') || t.includes('tempo run') || t.includes('sprint') ||
      t.includes('deadlift') || t.includes('squat') || t.includes('benchpress') || t.includes('bench press') || t.includes('shoulder press') || t.includes('gym 1 jam') || t.includes('angkat beban') || t.includes('push up 50') ||
      t.includes('belajar 1 jam') || t.includes('coding 1 jam') || t.includes('study 1 hour') || t.includes('work 1 hour') || t.includes('figma design') || t.includes('desain layout') || t.includes('membuat desain') ||
      t.includes('deep cleaning') || t.includes('cat ulang') || t.includes('perbaikan rumah') || t.includes('expert') || t.includes('sulit')
    ) {
      return 'expert';
    }

    // Level 3: Adept (Tantangan Normal)
    if (
      t.includes('jogging 20') || t.includes('home workout') || t.includes('cardio') || t.includes('yoga') || t.includes('sepeda 5') || t.includes('berenang 30') ||
      t.includes('belajar 30') || t.includes('coding 30') || t.includes('review materi') || t.includes('tugas harian') || t.includes('tulis artikel') || t.includes('nulis draft') ||
      t.includes('cuci baju') || t.includes('setrika') || t.includes('rapiin lemari') || t.includes('belanja bulanan') ||
      t.includes('baca buku self') || t.includes('puasa sosmed') || t.includes('adept')
    ) {
      return 'adept';
    }

    // Level 1: Trivial (Tugas Sangat Ringan)
    if (
      t.includes('minum') || t.includes('water') || t.includes('vitamin') || t.includes('suplemen') || t.includes('obat') || t.includes('bangun pagi') || t.includes('tidur tepat') ||
      t.includes('buang sampah') || t.includes('rapiin kasur') || t.includes('make bed') || t.includes('lap meja') ||
      t.includes('stretching') || t.includes('peregangan') || t.includes('jalan santai') || t.includes('jalan kaki 10') ||
      t.includes('cek email') || t.includes('baca 1 hal') || t.includes('baca 2 hal') || t.includes('tulis jurnal 1') ||
      t.includes('trivial') || t.includes('novice')
    ) {
      return 'trivial';
    }

    // Level 2: Casual (Aktivitas Santai/Ringan)
    if (
      t.includes('meditasi') || t.includes('meditation') || t.includes('skincare') || t.includes('mandi') || t.includes('journaling') || t.includes('diary') ||
      t.includes('cuci piring') || t.includes('sapu') || t.includes('ngepel') || t.includes('lap jendela') || t.includes('siram tanaman') ||
      t.includes('jalan kaki 30') || t.includes('plank 1') || t.includes('push up 10') || t.includes('sit up 10') ||
      t.includes('baca 5 hal') || t.includes('baca 10 hal') || t.includes('read 5 pages') || t.includes('read 10 pages') || t.includes('nonton tutorial') || t.includes('duolingo') ||
      t.includes('casual') || t.includes('ringan')
    ) {
      return 'casual';
    }

    // Default to Adept (Tugas Menantang / Normal)
    return 'adept';
  };

  // Phase 2: 6 Difficulty Levels XP/Gold allocation
  const getDifficultyRewards = (difficulty) => {
    switch (difficulty) {
      case 'trivial': return { xp: 10, gold: 5 };
      case 'casual': return { xp: 25, gold: 15 };
      case 'adept': return { xp: 45, gold: 30 };
      case 'expert': return { xp: 75, gold: 50 };
      case 'master': return { xp: 120, gold: 80 };
      case 'grandmaster': return { xp: 200, gold: 150 };
      default: return { xp: 45, gold: 30 };
    }
  };

  // Add a new Quest
  const addQuest = async (questData) => {
    const autoDifficulty = analyzeQuestDifficulty(questData.title);
    const newQuest = {
      id: 'q_' + Date.now(),
      title: questData.title,
      type: questData.type || 'todo',
      difficulty: autoDifficulty, // automatically calculated difficulty!
      category: questData.category || 'work',
      streak: questData.type === 'daily' ? 0 : undefined,
      lastCompleted: questData.type === 'daily' ? null : undefined,
      bossName: questData.type === 'boss' ? (questData.bossName || 'Target Utama Proyek') : undefined,
      bossHp: questData.type === 'boss' ? 100 : undefined,
      bossMaxHp: questData.type === 'boss' ? 100 : undefined,
      subtasks: questData.type === 'boss' ? (questData.subtasks || []) : undefined
    };
    setQuests((prev) => [newQuest, ...prev]);
    addFloatingText(`Quest ${autoDifficulty.toUpperCase()} Ditambahkan`, 'system');

    if (user) {
      try {
        await supabase.from('quests').insert({
          id: newQuest.id,
          user_id: user.id,
          title: newQuest.title,
          type: newQuest.type,
          difficulty: newQuest.difficulty,
          category: newQuest.category,
          streak: newQuest.streak,
          last_completed: newQuest.lastCompleted,
          boss_name: newQuest.bossName,
          boss_hp: newQuest.bossHp,
          boss_max_hp: newQuest.bossMaxHp,
          subtasks: newQuest.subtasks
        });
      } catch (err) {
        console.error("Gagal menambah quest ke cloud", err);
      }
    }
  };

  // Delete Quest
  const deleteQuest = async (id) => {
    setQuests((prev) => prev.filter((q) => q.id !== id));
    if (user) {
      try {
        await supabase.from('quests').delete().eq('id', id).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal menghapus quest dari cloud", err);
      }
    }
  };

  // Check/Complete Quest
  const completeQuest = async (id) => {
    const quest = quests.find((q) => q.id === id);
    if (!quest || quest.completed) return;

    let earnedXp = 0;
    let earnedGold = 0;
    let newStreak = 0;

    const baseRewards = getDifficultyRewards(quest.difficulty);
    if (quest.type === 'daily') {
      newStreak = (quest.streak || 0) + 1;
      const streakBonus = Math.min(2, 1 + (newStreak * 0.1));
      earnedXp = Math.round(baseRewards.xp * streakBonus);
      earnedGold = Math.round(baseRewards.gold * streakBonus);
    } else if (quest.type === 'todo') {
      earnedXp = baseRewards.xp;
      earnedGold = baseRewards.gold;
    } else if (quest.type === 'boss') {
      // boss final completion reward
      earnedXp = 100; 
      earnedGold = 100;
    }

    setQuests((prevQuests) => {
      return prevQuests.map((q) => {
        if (q.id === id) {
          if (q.type === 'daily') {
            return {
              ...q,
              completed: true,
              streak: newStreak,
              lastCompleted: new Date().toISOString()
            };
          } else if (q.type === 'todo') {
            return { ...q, completed: true };
          } else if (q.type === 'boss') {
            return {
              ...q,
              completed: true,
              bossHp: 0,
              subtasks: q.subtasks.map(s => ({ ...s, completed: true }))
            };
          }
        }
        return q;
      });
    });

    if (user) {
      try {
        let updatedFields = {};
        if (quest.type === 'daily') {
          updatedFields = {
            completed: true,
            streak: newStreak,
            last_completed: new Date().toISOString()
          };
        } else if (quest.type === 'todo') {
          updatedFields = { completed: true };
        } else if (quest.type === 'boss') {
          updatedFields = {
            completed: true,
            boss_hp: 0,
            subtasks: quest.subtasks.map(s => ({ ...s, completed: true }))
          };
        }
        await supabase.from('quests').update(updatedFields).eq('id', id).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal memperbarui quest di cloud", err);
      }
    }

    // Award XP, Gold & update Pet growth
    addRewardsToCharacter(earnedXp, earnedGold, newStreak);
    
    // Phase 2: Water & Fertilizer rewards based on task categories, scaled by difficulty
    // physical (Olah Raga) or chores (Olah Rumah) -> award Water
    // intellectual (Olah Otak) or work (Olah Diri) -> award Fertilizer
    let resourceAward = 1;
    if (quest.difficulty === 'adept' || quest.difficulty === 'expert') {
      resourceAward = 2;
    } else if (quest.difficulty === 'master' || quest.difficulty === 'grandmaster') {
      resourceAward = 3;
    }

    if (quest.category === 'physical' || quest.category === 'chores') {
      setWater(w => w + resourceAward);
      addFloatingText(`+${resourceAward} Air Segar 💧`, 'pet');
    } else {
      setFertilizer(f => f + resourceAward);
      addFloatingText(`+${resourceAward} Pupuk Organik 🧫`, 'pet');
    }

    // Log daily activity heatmap progress
    logActivity();
    
    // Play Quest Clear visual effect
    if (quest.type === 'boss') {
      setActiveSlash('boss_defeat');
    } else {
      setActiveSlash(theme === 'light' ? 'slash' : 'magic');
    }
    
    setTimeout(() => {
      setActiveSlash(null);
    }, 1500);
  };

  // Award character XP & Gold, recalculate Level Up
  const addRewardsToCharacter = (xpAmount, goldAmount, newStreak = 0) => {
    setCharacter((prevChar) => {
      let nextXp = prevChar.xp + xpAmount;
      let currentLevel = prevChar.level;
      let xpNeeded = prevChar.level * 100;
      let hpHeal = 0;
      let statUpgrades = { ...prevChar.stats };
      let lvlUp = false;

      while (nextXp >= xpNeeded) {
        nextXp -= xpNeeded;
        currentLevel += 1;
        xpNeeded = currentLevel * 100;
        lvlUp = true;
        
        // Auto boost stats slightly based on level up
        statUpgrades.str += 1;
        statUpgrades.dex += 1;
        statUpgrades.int += 1;
        statUpgrades.con += 1;
      }

      if (lvlUp) {
        addFloatingText('LEVEL UP!', 'levelup');
        setActiveSlash('levelup');
        hpHeal = 100; // Restore full HP
        setTimeout(() => setActiveSlash(null), 2000);
      } else {
        if (newStreak > 1) {
          addFloatingText(`Combo Streak! x${(1 + newStreak * 0.1).toFixed(1)}`, 'combo');
        }
        addFloatingText(`+${xpAmount} XP`, 'xp');
        addFloatingText(`+${goldAmount} Gold`, 'gold');
      }

      return {
        ...prevChar,
        level: currentLevel,
        xp: nextXp,
        xpNeeded: xpNeeded,
        hp: lvlUp ? prevChar.maxHp : Math.min(prevChar.maxHp, prevChar.hp + hpHeal),
        gold: prevChar.gold + goldAmount,
        stats: statUpgrades
      };
    });

    // Pet Companion also grows: gains 50% fraction of XP without reducing character XP
    setPet((prevPet) => {
      const petXpGained = Math.round(xpAmount * 0.5);
      const totalPetXp = prevPet.xp + petXpGained;
      
      // Stage names and limits are visual in PetCompanion, but we track the XP accum
      return {
        ...prevPet,
        xp: totalPetXp,
        happiness: Math.min(100, prevPet.happiness + 2)
      };
    });
  };

  // Toggle Boss Subtask Completion (deals damage to boss HP)
  const toggleBossSubtask = async (bossQuestId, subtaskId) => {
    let wasDamaged = false;
    let finalBossDefeated = false;
    let damageFloat = 0;

    setQuests((prevQuests) => {
      return prevQuests.map((q) => {
        if (q.id === bossQuestId && q.type === 'boss') {
          const updatedSubtasks = q.subtasks.map((s) => {
            if (s.id === subtaskId) {
              wasDamaged = !s.completed; // If not completed previously, we are completing it now -> deal damage
              return { ...s, completed: !s.completed };
            }
            return s;
          });

          // Calculate Boss HP based on percentage of completed subtasks
          const completedCount = updatedSubtasks.filter(s => s.completed).length;
          const totalCount = updatedSubtasks.length;
          const newHp = totalCount > 0 ? Math.round(100 - (completedCount / totalCount) * 100) : 0;
          
          damageFloat = totalCount > 0 ? Math.round(100 / totalCount) : 100;
          if (newHp === 0 && !q.completed) {
            finalBossDefeated = true;
          }

          if (user) {
            supabase.from('quests').update({
              subtasks: updatedSubtasks,
              boss_hp: newHp,
              completed: newHp === 0
            }).eq('id', bossQuestId).eq('user_id', user.id).then(({ error }) => {
              if (error) console.error("Gagal update subtask ke cloud", error);
            });
          }

          return {
            ...q,
            subtasks: updatedSubtasks,
            bossHp: newHp
          };
        }
        return q;
      });
    });

    if (wasDamaged) {
      addFloatingText(`💥 -${damageFloat}% Boss HP!`, 'damage');
      addRewardsToCharacter(40, 25);
    }

    if (finalBossDefeated) {
      completeQuest(bossQuestId);
    }
  };

  // Penalize / Damage player HP when missed daily (e.g. End Day triggers)
  const endDayReset = async () => {
    let uncompletedCount = 0;
    
    quests.forEach((q) => {
      if (q.type === 'daily' && !q.completed) {
        uncompletedCount += 1;
      }
    });

    // Penalty: 10 HP per uncompleted daily
    const totalDamage = uncompletedCount * 10;
    
    if (totalDamage > 0) {
      setCharacter((prevChar) => {
        const newHp = Math.max(0, prevChar.hp - totalDamage);
        
        if (newHp === 0) {
          // Faint Penalty
          const goldLoss = Math.round(prevChar.gold * 0.2);
          const levelLoss = Math.max(1, prevChar.level - 1);
          
          addFloatingText('💔 KARENA LELAH! Kehilangan 1 Level & 20% Gold.', 'damage');
          
          return {
            ...prevChar,
            hp: 100, // Revived
            level: levelLoss,
            xp: 0,
            xpNeeded: levelLoss * 100,
            gold: Math.max(0, prevChar.gold - goldLoss)
          };
        } else {
          addFloatingText(`💔 Tugas terlewat! Kehilangan ${totalDamage} HP`, 'damage');
          return { ...prevChar, hp: newHp };
        }
      });

      // Break streaks of all uncompleted dailies
      setQuests((prevQuests) => {
        return prevQuests.map((q) => {
          if (q.type === 'daily' && !q.completed) {
            return { ...q, streak: 0 };
          }
          return q;
        });
      });
    } else {
      addFloatingText('✨ Hari Bersih! Emas +20', 'gold');
      setCharacter(prev => ({ ...prev, gold: prev.gold + 20 }));
    }

    // Reset completed dailies for the next day
    setQuests((prevQuests) => {
      return prevQuests.map((q) => {
        if (q.type === 'daily') {
          return { ...q, completed: false };
        }
        return q;
      });
    });

    if (user) {
      try {
        const completedDailies = quests.filter(q => q.type === 'daily' && q.completed);
        const uncompletedDailies = quests.filter(q => q.type === 'daily' && !q.completed);
        
        if (completedDailies.length > 0) {
          await supabase.from('quests')
            .update({ completed: false })
            .in('id', completedDailies.map(q => q.id))
            .eq('user_id', user.id);
        }
        if (uncompletedDailies.length > 0) {
          await supabase.from('quests')
            .update({ completed: false, streak: 0 })
            .in('id', uncompletedDailies.map(q => q.id))
            .eq('user_id', user.id);
        }
      } catch (err) {
        console.error("Gagal mereset harian di cloud", err);
      }
    }
  };

  // Buy Shop Gear or claim Rewards
  const purchaseShopItem = (itemId, cost, isCustomReward = false) => {
    if (character.gold < cost) {
      addFloatingText('❌ Emas tidak cukup!', 'damage');
      return false;
    }

    // Deduct Gold
    setCharacter(prev => ({ ...prev, gold: prev.gold - cost }));

    if (isCustomReward) {
      setInventory((prev) => [...prev, itemId]);
      addFloatingText('🎉 Hadiah Masuk Inventori!', 'gold');
      return true;
    }

    // Purchase system item
    const shopItem = DEFAULT_SHOP_ITEMS.find((i) => i.id === itemId);
    if (!shopItem) return false;

    // Equip items or add to inventory
    if (shopItem.type === 'consumable' || shopItem.type === 'pet_food') {
      setInventory((prev) => [...prev, itemId]);
      addFloatingText(`📦 Dibeli: ${shopItem.name}`, 'system');
    } else {
      // Equipment upgrade: Equip it
      setCharacter((prev) => {
        const currentEquipped = { ...prev.equipped };
        const slot = shopItem.type; // weapon, head, armor, boots
        
        // Remove old stat boosts
        const prevItem = DEFAULT_SHOP_ITEMS.find(i => i.id === currentEquipped[slot]);
        const updatedStats = { ...prev.stats };
        
        if (prevItem && prevItem.statBoost) {
          Object.keys(prevItem.statBoost).forEach(stat => {
            updatedStats[stat] -= prevItem.statBoost[stat];
          });
        }

        // Apply new stat boosts
        if (shopItem.statBoost) {
          Object.keys(shopItem.statBoost).forEach(stat => {
            updatedStats[stat] += shopItem.statBoost[stat];
          });
        }

        currentEquipped[slot] = shopItem.id;
        
        return {
          ...prev,
          equipped: currentEquipped,
          stats: updatedStats
        };
      });
      
      setInventory((prev) => [...prev, shopItem.id]);
      addFloatingText(`⚔️ Memakai: ${shopItem.name}`, 'system');
    }

    return true;
  };

  // Consume / Use an item from inventory
  const useInventoryItem = (itemId, indexInInventory) => {
    const shopItem = DEFAULT_SHOP_ITEMS.find(i => i.id === itemId);
    const customReward = customRewards.find(r => r.id === itemId);
    
    if (!shopItem && !customReward) return;

    if (shopItem) {
      if (shopItem.type === 'consumable') {
        setCharacter((prev) => ({
          ...prev,
          hp: Math.min(prev.maxHp, prev.hp + shopItem.heal)
        }));
        addFloatingText(`🧪 HP Pulih +${shopItem.heal}`, 'xp');
      } else if (shopItem.type === 'pet_food') {
        setPet((prev) => ({
          ...prev,
          happiness: Math.min(100, prev.happiness + shopItem.happiness),
          xp: prev.xp + 50
        }));
        addFloatingText(`🥩 Kebahagiaan Tumbuhan +${shopItem.happiness} & +50 XP`, 'pet');
      } else {
        return;
      }
    } else if (customReward) {
      addFloatingText(`🎉 Menikmati: ${customReward.name}`, 'gold');
    }

    setInventory((prev) => prev.filter((_, idx) => idx !== indexInInventory));
  };

  // Add Custom Reward to Shop
  const addCustomReward = async (name, cost, description = '') => {
    const newReward = {
      id: 'rew_' + Date.now(),
      name,
      cost: parseInt(cost, 10) || 10,
      description,
      type: 'custom'
    };
    setCustomRewards((prev) => [newReward, ...prev]);
    addFloatingText('+Hadiah Kustom Ditambahkan', 'system');

    if (user) {
      try {
        await supabase.from('custom_rewards').insert({
          id: newReward.id,
          user_id: user.id,
          name: newReward.name,
          cost: newReward.cost,
          description: newReward.description
        });
      } catch (err) {
        console.error("Gagal menambah hadiah kustom ke cloud", err);
      }
    }
  };

  // Delete Custom Reward
  const deleteCustomReward = async (id) => {
    setCustomRewards((prev) => prev.filter((r) => r.id !== id));
    if (user) {
      try {
        await supabase.from('custom_rewards').delete().eq('id', id).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal menghapus hadiah kustom dari cloud", err);
      }
    }
  };

  // Customize Avatar Details
  const customizeAvatar = (name, characterClass) => {
    setCharacter((prev) => ({
      ...prev,
      name: name || prev.name,
      class: characterClass || prev.class
    }));
    
    // Pet is locked to Plant, so we no longer toggle theme pet type here
    addFloatingText('Karakter Disimpan!', 'system');
  };

  // Customize Pet Companion Name
  const customizePet = (name) => {
    setPet((prev) => ({ ...prev, name: name || prev.name }));
    addFloatingText('Nama Pet Disimpan!', 'system');
  };

  // Custom Category Tag Renaming
  const updateTag = (key, value) => {
    setCustomTags((prev) => ({
      ...prev,
      [key]: value
    }));
    addFloatingText('Kategori Diperbarui!', 'system');
  };

  // Finance operations
  const addTransaction = async (description, amount, type, category, goalId = null) => {
    const newTx = {
      id: 'tx_' + Date.now(),
      description,
      amount: parseFloat(amount) || 0,
      type,
      category: category || 'savings',
      goalId
    };
    setFinanceTransactions(prev => [newTx, ...prev]);
    addFloatingText(type === 'income' ? '+Keuangan Masuk' : '-Keuangan Keluar', 'system');

    if (user) {
      try {
        await supabase.from('finance_transactions').insert({
          id: newTx.id,
          user_id: user.id,
          description: newTx.description,
          amount: newTx.amount,
          type: newTx.type,
          category: newTx.category,
          goal_id: newTx.goalId
        });
      } catch (err) {
        console.error("Gagal menambah transaksi ke cloud", err);
      }
    }
  };

  const deleteTransaction = async (id) => {
    setFinanceTransactions(prev => prev.filter(t => t.id !== id));
    if (user) {
      try {
        await supabase.from('finance_transactions').delete().eq('id', id).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal menghapus transaksi dari cloud", err);
      }
    }
  };

  const addFinanceGoal = async (name, targetAmount) => {
    const newGoal = {
      id: 'fg_' + Date.now(),
      name,
      targetAmount: parseFloat(targetAmount) || 0,
      currentSaved: 0,
      completed: false
    };
    setFinanceGoals(prev => [newGoal, ...prev]);
    addFloatingText('+Target Tabungan Ditambahkan', 'system');

    if (user) {
      try {
        await supabase.from('finance_goals').insert({
          id: newGoal.id,
          user_id: user.id,
          name: newGoal.name,
          target_amount: newGoal.targetAmount,
          current_saved: newGoal.currentSaved,
          completed: newGoal.completed
        });
      } catch (err) {
        console.error("Gagal menambah target tabungan ke cloud", err);
      }
    }
  };

  const deleteFinanceGoal = async (id) => {
    setFinanceGoals(prev => prev.filter(g => g.id !== id));
    if (user) {
      try {
        await supabase.from('finance_goals').delete().eq('id', id).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal menghapus target tabungan dari cloud", err);
      }
    }
  };

  const contributeToGoal = async (goalId, amount, customDesc = null) => {
    const amt = parseFloat(amount) || 0;
    if (amt <= 0) return;

    let isCompletedNow = false;
    let goalName = '';

    setFinanceGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newSaved = Math.min(g.targetAmount, g.currentSaved + amt);
        isCompletedNow = newSaved >= g.targetAmount && !g.completed;
        goalName = g.name;
        return {
          ...g,
          currentSaved: newSaved,
          completed: newSaved >= g.targetAmount
        };
      }
      return g;
    }));

    const txDesc = customDesc || `Simpanan: ${goalName}`;
    await addTransaction(txDesc, amt, 'expense', 'savings', goalId);

    if (user) {
      try {
        const g = financeGoals.find(goal => goal.id === goalId);
        if (g) {
          const newSaved = Math.min(g.targetAmount, g.currentSaved + amt);
          await supabase.from('finance_goals').update({
            current_saved: newSaved,
            completed: newSaved >= g.targetAmount
          }).eq('id', goalId).eq('user_id', user.id);
        }
      } catch (err) {
        console.error("Gagal memperbarui target tabungan di cloud", err);
      }
    }

    if (isCompletedNow) {
      addFloatingText('🎯 TARGET TERCAPAI!', 'levelup');
      addRewardsToCharacter(200, 150); 
    } else {
      addFloatingText(`Tabungan Ditambah +Rp ${amt.toLocaleString()}`, 'system');
    }
  };

  const logActivity = () => {
    const today = new Date().toISOString().split('T')[0];
    setActivityLog(prev => ({
      ...prev,
      [today]: (prev[today] || 0) + 1
    }));
  };

  // Phase 2: Plant Care Actions
  const waterPet = () => {
    if (water <= 0) {
      addFloatingText('❌ Air Segar Habis! Selesaikan Quest Fisik.', 'damage');
      return;
    }
    setWater(w => w - 1);
    
    const isNeedMatch = currentNeed === 'water';
    const xpGained = isNeedMatch ? 40 : 15;
    const happinessGained = isNeedMatch ? 20 : 5;

    // Toggle current need randomly between 'water' and 'fertilizer'
    setCurrentNeed(Math.random() > 0.5 ? 'water' : 'fertilizer');

    // Grow pet
    setPet((prevPet) => {
      const totalPetXp = prevPet.xp + xpGained;
      const newHappiness = Math.min(100, prevPet.happiness + happinessGained);
      return {
        ...prevPet,
        xp: totalPetXp,
        happiness: newHappiness
      };
    });

    addFloatingText(`💧 Menyiram Air (+${xpGained} Pet XP)`, 'pet');

    // Increment fruit progress if pet is Stage 6+ (XP >= 500)
    if (pet.xp >= 500 && !hasFruit) {
      const progressInc = isNeedMatch ? 25 : 10;
      setFruitProgress((prev) => {
        const nextProgress = Math.min(100, prev + progressInc);
        if (nextProgress >= 100) {
          setHasFruit(true);
          addFloatingText('🍎 Buah Zen Tumbuh Matang!', 'levelup');
        }
        return nextProgress;
      });
    }
  };

  const fertilizePet = () => {
    if (fertilizer <= 0) {
      addFloatingText('❌ Pupuk Organik Habis! Selesaikan Quest Otak.', 'damage');
      return;
    }
    setFertilizer(f => f - 1);
    
    const isNeedMatch = currentNeed === 'fertilizer';
    const xpGained = isNeedMatch ? 40 : 15;
    const happinessGained = isNeedMatch ? 20 : 5;

    // Toggle need
    setCurrentNeed(Math.random() > 0.5 ? 'water' : 'fertilizer');

    setPet((prevPet) => {
      const totalPetXp = prevPet.xp + xpGained;
      const newHappiness = Math.min(100, prevPet.happiness + happinessGained);
      return {
        ...prevPet,
        xp: totalPetXp,
        happiness: newHappiness
      };
    });

    addFloatingText(`🧫 Memberi Pupuk (+${xpGained} Pet XP)`, 'pet');

    // Increment fruit progress if pet is Stage 6+ (XP >= 500)
    if (pet.xp >= 500 && !hasFruit) {
      const progressInc = isNeedMatch ? 25 : 10;
      setFruitProgress((prev) => {
        const nextProgress = Math.min(100, prev + progressInc);
        if (nextProgress >= 100) {
          setHasFruit(true);
          addFloatingText('🍎 Buah Zen Tumbuh Matang!', 'levelup');
        }
        return nextProgress;
      });
    }
  };

  const harvestFruit = () => {
    if (!hasFruit) return;
    setHasFruit(false);
    setFruitProgress(0);

    // Roll random mystical rewards
    const rewards = [
      { type: 'gold', val: 250, label: 'Koin Emas Kuno (+250 Gold) 🪙' },
      { type: 'hp', val: 100, label: 'Ramuan Hidup Abadi (+100 HP) 🧪' },
      { type: 'str', val: 4, label: 'Madu Kekuatan Murni (+4 STR Permanen) 💪' },
      { type: 'int', val: 4, label: 'Ramuan Fokus Mendalam (+4 INT Permanen) 🔮' }
    ];

    const rolled = rewards[Math.floor(Math.random() * rewards.length)];

    if (rolled.type === 'gold') {
      setCharacter(prev => ({ ...prev, gold: prev.gold + rolled.val }));
    } else if (rolled.type === 'hp') {
      setCharacter(prev => ({ ...prev, hp: Math.min(prev.maxHp, prev.hp + rolled.val) }));
    } else if (rolled.type === 'str') {
      setCharacter(prev => ({
        ...prev,
        stats: { ...prev.stats, str: prev.stats.str + rolled.val }
      }));
    } else if (rolled.type === 'int') {
      setCharacter(prev => ({
        ...prev,
        stats: { ...prev.stats, int: prev.stats.int + rolled.val }
      }));
    }

    addFloatingText(`🍎 Panen: ${rolled.label}`, 'levelup');
    setActiveSlash('levelup');
    setTimeout(() => setActiveSlash(null), 2000);
  };

  const resetAllData = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error("Gagal logout saat reset", e);
    }
    localStorage.clear();
    window.location.reload();
  };

  return (
    <GameStateContext.Provider value={{
      theme, setTheme,
      character, setCharacter,
      quests,
      customRewards,
      inventory,
      pet,
      customTags,
      layout, setLayout,
      activeSlash,
      floatingTexts,
      shopItems: DEFAULT_SHOP_ITEMS,
      getDifficultyRewards,
      addQuest,
      deleteQuest,
      completeQuest,
      toggleBossSubtask,
      endDayReset,
      purchaseShopItem,
      useInventoryItem,
      addCustomReward,
      deleteCustomReward,
      customizeAvatar,
      customizePet,
      updateTag,
      addFloatingText,
      financeTransactions,
      financeGoals,
      activityLog,
      addTransaction,
      deleteTransaction,
      addFinanceGoal,
      deleteFinanceGoal,
      contributeToGoal,
      addRewardsToCharacter,
      // Phase 2 states and actions
      water,
      fertilizer,
      fruitProgress,
      hasFruit,
      currentNeed,
      waterPet,
      fertilizePet,
      harvestFruit,
      analyzeQuestDifficulty,
      // Supabase authentication & data migration
      user,
      migrateLocalDataToCloud,
      resetAllData
    }}>
      {children}
    </GameStateContext.Provider>
  );
};

export const useGameState = () => useContext(GameStateContext);
