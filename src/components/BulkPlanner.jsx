import { useState, useEffect, useRef } from 'react';
import { create } from 'zustand';
import { useGameState } from '../context/GameStateContext';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Dumbbell, 
  Apple, 
  DollarSign, 
  ShieldAlert, 
  Award, 
  Calendar, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  RefreshCw, 
  Info,
  Scale,
  Edit2,
  Check,
  X,
  Sparkles,
  Briefcase
} from 'lucide-react';

const DEFAULT_FOODS_BULK = [
  { id: 'f1', name: 'Telur Ayam/Kg', price: 28000, qty: 1 },
  { id: 'f2', name: 'Susu UHT/Liter', price: 16000, qty: 1 },
  { id: 'f3', name: 'Kacang Hijau/Kg', price: 28000, qty: 1 },
  { id: 'f4', name: 'Oatmeal/Kg', price: 30000, qty: 1 }
];

const DEFAULT_FOODS_CUT = [
  { id: 'fc1', name: 'Telur Ayam/Kg', price: 28000, qty: 1 },
  { id: 'fc2', name: 'Dada Ayam Fillet/Kg', price: 60000, qty: 1 },
  { id: 'fc3', name: 'Oatmeal/Kg', price: 30000, qty: 1 },
  { id: 'fc4', name: 'Susu UHT/Liter', price: 16000, qty: 1 }
];

const DEFAULT_MEALS = {
  bulk: [
    { id: 'm1', time: 'Pagi / Sarapan', name: 'Oatmeal 100g + Susu UHT 250ml (Glikogen Booster)', checked: false },
    { id: 'm2', time: 'Siang / Makan Besar', name: 'Double Nasi Warteg + Tahu/Tempe + 3 Telur Rebus', checked: false },
    { id: 'm3', time: 'Sore / Pre-Workout', name: 'Rebusan Kacang Hijau 100g (Energi FST-7)', checked: false },
    { id: 'm4', time: 'Malam / Sebelum Tidur', name: '3 Telur Rebus/Ceplok + Susu UHT 250ml (Pemulihan)', checked: false }
  ],
  cut: [
    { id: 'm1', time: 'Pagi / Sarapan', name: 'Oatmeal 60g diseduh dengan Air Hangat', checked: false },
    { id: 'm2', time: 'Siang / Makan Besar', name: 'Nasi 1/2 porsi + Dada Ayam Bakar 200g + Tempe Orek', checked: false },
    { id: 'm3', time: 'Sore / Pre-Workout', name: 'Kopi Hitam Tanpa Gula + 1 Buah Pisang', checked: false },
    { id: 'm4', time: 'Malam / Sebelum Tidur', name: '3 Putih Telur Rebus + Tumis Brokoli/Buncis', checked: false }
  ],
  maintain: [
    { id: 'm1', time: 'Pagi / Sarapan', name: 'Oatmeal 80g + Susu UHT 150ml', checked: false },
    { id: 'm2', time: 'Siang / Makan Besar', name: 'Nasi 1 porsi + Lauk Dada Ayam / Ikan + Tahu Tempe', checked: false },
    { id: 'm3', time: 'Sore / Pre-Workout', name: 'Kacang Hijau 80g atau Roti Gandum Selai Kacang', checked: false },
    { id: 'm4', time: 'Malam / Sebelum Tidur', name: '2 Telur Rebus + Susu UHT 200ml', checked: false }
  ]
};

// Unified Workout Program (Sebastian Oreb + Hany Rambod + Jamal Browner)
const UNIFIED_WORKOUTS = {
  day1: {
    name: 'HARI 1: SQUAT & BENCH (Compound Heavy) + Core',
    exercises: [
      { id: 'un_1', name: 'Competition Squat', sets: 5, reps: '5', weight: 124, type: 'main', completed: false },
      { id: 'un_2', name: 'Competition Bench', sets: 3, reps: '8', weight: 68, type: 'main', completed: false },
      { id: 'un_3', name: 'Romanian Deadlift (RDL)', sets: 3, reps: '10', weight: 85, type: 'accessory', completed: false },
      { id: 'un_4', name: 'Bulgarian Split Squats', sets: 3, reps: '10', weight: 15, type: 'accessory', completed: false },
      { id: 'un_5', name: '[FST-7 Finisher] Leg Extensions', sets: 7, reps: '12', weight: 30, type: 'fst7', completed: false },
      { id: 'un_6', name: 'Heavy Plank (Browner Core Peak)', sets: 3, reps: '60s', weight: 15, type: 'accessory', completed: false }
    ]
  },
  day2: {
    name: 'HARI 2: BENCH & DEADLIFT (Jeda / Paused Sumo & Conv)',
    exercises: [
      { id: 'un_7', name: 'Paused Deadlift (1" off floor)', sets: 3, reps: '4', weight: 119, type: 'main', completed: false },
      { id: 'un_8', name: 'Spoto Press (Bench Variasi)', sets: 3, reps: '8', weight: 63, type: 'main', completed: false },
      { id: 'un_9', name: 'Incline Dumbbell Press', sets: 3, reps: '10', weight: 22, type: 'accessory', completed: false },
      { id: 'un_10', name: 'Low Cable Flyes', sets: 3, reps: '12', weight: 15, type: 'accessory', completed: false },
      { id: 'un_11', name: 'Seated Dumbbell Overhead Press', sets: 3, reps: '10', weight: 16, type: 'accessory', completed: false },
      { id: 'un_12', name: '[FST-7 Finisher] Dumbbell Lateral Raises', sets: 7, reps: '15', weight: 8, type: 'fst7', completed: false },
      { id: 'un_13', name: 'Ab Wheel Rollouts (Core)', sets: 3, reps: '12', weight: 0, type: 'accessory', completed: false }
    ]
  },
  day3: {
    name: 'HARI 3: DEADLIFT VOLUME + Punggung Tebal & Lebar',
    exercises: [
      { id: 'un_14', name: 'Romanian Deadlift (Volume Focus)', sets: 5, reps: '8', weight: 85, type: 'main', completed: false },
      { id: 'un_15', name: 'Weighted Pull-Ups', sets: 3, reps: 'Max', weight: 10, type: 'accessory', completed: false },
      { id: 'un_16', name: 'T-Bar Rows', sets: 3, reps: '10', weight: 35, type: 'accessory', completed: false },
      { id: 'un_17', name: 'Cable Pullovers', sets: 3, reps: '15', weight: 20, type: 'accessory', completed: false },
      { id: 'un_18', name: 'Seated Rear Delt Flyes', sets: 3, reps: '15', weight: 10, type: 'accessory', completed: false },
      { id: 'un_19', name: '[FST-7 Finisher] Face Pulls', sets: 7, reps: '20', weight: 20, type: 'fst7', completed: false }
    ]
  },
  day4: {
    name: 'HARI 4: LOWER BODY VOLUME + Core Stabilization',
    exercises: [
      { id: 'un_20', name: 'Front Squat / Safety Bar Squat', sets: 3, reps: '8', weight: 83, type: 'main', completed: false },
      { id: 'un_21', name: 'Leg Press (Wide Stance)', sets: 3, reps: '12', weight: 140, type: 'accessory', completed: false },
      { id: 'un_22', name: 'Hack Squats', sets: 3, reps: '10', weight: 50, type: 'accessory', completed: false },
      { id: 'un_23', name: 'Lying Leg Curls', sets: 3, reps: '15', weight: 35, type: 'accessory', completed: false },
      { id: 'un_24', name: '[FST-7 Finisher] Calf Raises', sets: 7, reps: '15', weight: 30, type: 'fst7', completed: false },
      { id: 'un_25', name: 'Hanging Leg Raises', sets: 3, reps: '15', weight: 0, type: 'accessory', completed: false }
    ]
  },
  day5: {
    name: 'HARI 5: DEADLIFT HEAVY (Competition Pull) & Arm Pump',
    exercises: [
      { id: 'un_26', name: 'Competition Deadlift (Top Set)', sets: 1, reps: '2', weight: 148, type: 'main', completed: false },
      { id: 'un_27', name: 'Competition Deadlift (Back-off)', sets: 3, reps: '4', weight: 127, type: 'main', completed: false },
      { id: 'un_28', name: 'Weighted Dips (Triceps/Chest)', sets: 3, reps: '10', weight: 5, type: 'accessory', completed: false },
      { id: 'un_29', name: 'Barbell Curls', sets: 4, reps: '10', weight: 25, type: 'accessory', completed: false },
      { id: 'un_30', name: 'Seated Incline Curls', sets: 3, reps: '12', weight: 12, type: 'accessory', completed: false },
      { id: 'un_31', name: 'EZ-Bar Preacher Curls', sets: 3, reps: '12', weight: 20, type: 'accessory', completed: false },
      { id: 'un_32', name: 'Overhead Tricep Extensions', sets: 3, reps: '12', weight: 16, type: 'accessory', completed: false },
      { id: 'un_33', name: 'Hammer Curls', sets: 3, reps: '15', weight: 12, type: 'accessory', completed: false },
      { id: 'un_34', name: '[FST-7 Finisher] Tricep Rope Pushdowns', sets: 7, reps: '12', weight: 20, type: 'fst7', completed: false }
    ]
  }
};

const DEFAULT_WEIGHT_LOGS = [
  { day: 1, weight: 61.0, date: new Date().toISOString().split('T')[0] }
];

const DEFAULT_VOLUME_LOGS = [];

const useFitnessStore = create((set, get) => ({
  phase: 'bulk',
  startWeight: 61.0,
  targetWeight: 68.0,
  duration: 90,
  height: 162,
  age: 21,
  activityLevel: 1.55,
  currentDay: 1,
  prSquatAllTime: 180,
  prSquatRecent: 165,
  prBenchAllTime: 120,
  prBenchRecent: 105,
  prDeadliftAllTime: 190,
  prDeadliftRecent: 170,
  foods: DEFAULT_FOODS_BULK,
  meals: DEFAULT_MEALS.bulk,
  workouts: UNIFIED_WORKOUTS,
  weightLogs: DEFAULT_WEIGHT_LOGS,
  volumeLogs: DEFAULT_VOLUME_LOGS,
  isLoaded: false,

  // Actions
  setField: (field, value) => {
    set({ [field]: value });
    get().saveToLocalStorage();
  },

  setMultipleFields: (fields) => {
    set(fields);
    get().saveToLocalStorage();
  },

  setIsLoaded: (val) => set({ isLoaded: val }),

  saveToLocalStorage: () => {
    const state = get();
    const fitnessData = {
      phase: state.phase,
      startWeight: state.startWeight,
      targetWeight: state.targetWeight,
      duration: state.duration,
      height: state.height,
      age: state.age,
      activityLevel: state.activityLevel,
      currentDay: state.currentDay,
      prSquatAllTime: state.prSquatAllTime,
      prSquatRecent: state.prSquatRecent,
      prBenchAllTime: state.prBenchAllTime,
      prBenchRecent: state.prBenchRecent,
      prDeadliftAllTime: state.prDeadliftAllTime,
      prDeadliftRecent: state.prDeadliftRecent,
      foods: state.foods,
      meals: state.meals,
      workouts: state.workouts,
      weightLogs: state.weightLogs,
      volumeLogs: state.volumeLogs
    };
    localStorage.setItem('sq_fitness_plan_v3', JSON.stringify(fitnessData));
  }
}));

export default function BulkPlanner() {
  const { 
    theme, 
    character, 
    addFloatingText, 
    addRewardsToCharacter,
    financeTransactions,
    addTransaction,
    deleteTransaction,
    user
  } = useGameState();
  // Selected Zustand States
  const phase = useFitnessStore(state => state.phase);
  const startWeight = useFitnessStore(state => state.startWeight);
  const targetWeight = useFitnessStore(state => state.targetWeight);
  const duration = useFitnessStore(state => state.duration);
  const height = useFitnessStore(state => state.height);
  const age = useFitnessStore(state => state.age);
  const activityLevel = useFitnessStore(state => state.activityLevel);
  const currentDay = useFitnessStore(state => state.currentDay);
  const prSquatAllTime = useFitnessStore(state => state.prSquatAllTime);
  const prSquatRecent = useFitnessStore(state => state.prSquatRecent);
  const prBenchAllTime = useFitnessStore(state => state.prBenchAllTime);
  const prBenchRecent = useFitnessStore(state => state.prBenchRecent);
  const prDeadliftAllTime = useFitnessStore(state => state.prDeadliftAllTime);
  const prDeadliftRecent = useFitnessStore(state => state.prDeadliftRecent);
  const foods = useFitnessStore(state => state.foods);
  const meals = useFitnessStore(state => state.meals);
  const workouts = useFitnessStore(state => state.workouts);
  const weightLogs = useFitnessStore(state => state.weightLogs);
  const volumeLogs = useFitnessStore(state => state.volumeLogs);
  const isLoadedStore = useFitnessStore(state => state.isLoaded);

  const setField = useFitnessStore(state => state.setField);
  const setMultipleFields = useFitnessStore(state => state.setMultipleFields);
  const setIsLoaded = useFitnessStore(state => state.setIsLoaded);

  // Wrapper functions for state compatibility
  const setPhase = (val) => setField('phase', val);
  const setStartWeight = (val) => setField('startWeight', val);
  const setTargetWeight = (val) => setField('targetWeight', val);
  const setDuration = (val) => setField('duration', val);
  const setHeight = (val) => setField('height', val);
  const setAge = (val) => setField('age', val);
  const setActivityLevel = (val) => setField('activityLevel', val);
  const setCurrentDay = (val) => setField('currentDay', val);
  const setPrSquatAllTime = (val) => setField('prSquatAllTime', val);
  const setPrSquatRecent = (val) => setField('prSquatRecent', val);
  const setPrBenchAllTime = (val) => setField('prBenchAllTime', val);
  const setPrBenchRecent = (val) => setField('prBenchRecent', val);
  const setPrDeadliftAllTime = (val) => setField('prDeadliftAllTime', val);
  const setPrDeadliftRecent = (val) => setField('prDeadliftRecent', val);
  const setFoods = (val) => setField('foods', val);
  const setMeals = (val) => setField('meals', val);
  const setWorkouts = (val) => setField('workouts', val);
  const setWeightLogs = (val) => setField('weightLogs', val);
  const setVolumeLogs = (val) => setField('volumeLogs', val);

  // No-op saveState for backward compatibility
  const saveState = () => {};

  const handleNumberChange = (ignoredSetter, key, valString) => {
    const val = valString === '' ? '' : Number(valString);
    setField(key, val);
  };

  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('sq_fitness_active_tab') || 'settings'); // settings, budget, meals, workouts, progress

  useEffect(() => {
    localStorage.setItem('sq_fitness_active_tab', activeTab);
  }, [activeTab]);

  // Transient UI states
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodPrice, setNewFoodPrice] = useState('');
  const [activeWorkoutDay, setActiveWorkoutDay] = useState('day1');
  const [newWeight, setNewWeight] = useState('');
  const [newWeightDay, setNewWeightDay] = useState('1');

  // State untuk edit latihan inline
  const [editingExerciseId, setEditingExerciseId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editSets, setEditSets] = useState(3);
  const [editReps, setEditReps] = useState('10');
  const [editWeight, setEditWeight] = useState(0);
  const [editType, setEditType] = useState('accessory');

  // State untuk tambah latihan inline
  const [addName, setAddName] = useState('');
  const [addSets, setAddSets] = useState(3);
  const [addReps, setAddReps] = useState('10');
  const [addWeight, setAddWeight] = useState(0);
  const [addType, setAddType] = useState('accessory');

  // Load state dari localStorage/Supabase jika ada
  useEffect(() => {
    setIsLoaded(false);
    if (user) {
      const loadSupabaseData = async () => {
        try {
          // Fetch Fitness Plan
          const { data: plan } = await supabase
            .from('fitness_plan')
            .select('*')
            .eq('user_id', user.id)
            .single();

          if (plan) {
            setMultipleFields({
              phase: plan.phase !== undefined && plan.phase !== null ? plan.phase : 'bulk',
              startWeight: plan.start_weight !== undefined && plan.start_weight !== null ? plan.start_weight : '',
              targetWeight: plan.target_weight !== undefined && plan.target_weight !== null ? plan.target_weight : '',
              duration: plan.duration !== undefined && plan.duration !== null ? plan.duration : '',
              height: plan.height !== undefined && plan.height !== null ? plan.height : '',
              age: plan.age !== undefined && plan.age !== null ? plan.age : '',
              activityLevel: plan.activity_level !== undefined && plan.activity_level !== null ? plan.activity_level : 1.55,
              currentDay: plan.current_day !== undefined && plan.current_day !== null ? plan.current_day : 1,
              prSquatAllTime: plan.pr_squat_all_time !== undefined && plan.pr_squat_all_time !== null ? plan.pr_squat_all_time : '',
              prSquatRecent: plan.pr_squat_recent !== undefined && plan.pr_squat_recent !== null ? plan.pr_squat_recent : '',
              prBenchAllTime: plan.pr_bench_all_time !== undefined && plan.pr_bench_all_time !== null ? plan.pr_bench_all_time : '',
              prBenchRecent: plan.pr_bench_recent !== undefined && plan.pr_bench_recent !== null ? plan.pr_bench_recent : '',
              prDeadliftAllTime: plan.pr_deadlift_all_time !== undefined && plan.pr_deadlift_all_time !== null ? plan.pr_deadlift_all_time : '',
              prDeadliftRecent: plan.pr_deadlift_recent !== undefined && plan.pr_deadlift_recent !== null ? plan.pr_deadlift_recent : '',
              foods: plan.foods || DEFAULT_FOODS_BULK,
              meals: plan.meals || DEFAULT_MEALS.bulk,
              workouts: plan.workouts || UNIFIED_WORKOUTS
            });
          } else {
            // If no plan in database, fallback to defaults
            setMultipleFields({
              foods: DEFAULT_FOODS_BULK,
              meals: DEFAULT_MEALS.bulk,
              workouts: UNIFIED_WORKOUTS,
              weightLogs: DEFAULT_WEIGHT_LOGS,
              volumeLogs: DEFAULT_VOLUME_LOGS
            });
          }

          // Fetch Weight Logs
          const { data: weights } = await supabase
            .from('weight_logs')
            .select('*')
            .eq('user_id', user.id)
            .order('day', { ascending: true });

          if (weights) {
            setField('weightLogs', weights.map(w => ({
              day: w.day,
              weight: Number(w.weight),
              date: w.date
            })));
          }

          // Fetch Volume Logs
          const { data: volumes } = await supabase
            .from('volume_logs')
            .select('*')
            .eq('user_id', user.id)
            .order('day', { ascending: true });

          if (volumes) {
            setField('volumeLogs', volumes.map(v => ({
              day: v.day,
              volume: Number(v.volume),
              date: v.date
            })));
          }
        } catch (err) {
          console.error("Gagal memuat data fitnes dari cloud", err);
        } finally {
          setIsLoaded(true);
        }
      };
      loadSupabaseData();
    } else {
      const saved = localStorage.getItem('sq_fitness_plan_v3');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setMultipleFields({
            phase: parsed.phase !== undefined && parsed.phase !== null ? parsed.phase : 'bulk',
            startWeight: parsed.startWeight !== undefined && parsed.startWeight !== null ? parsed.startWeight : '',
            targetWeight: parsed.targetWeight !== undefined && parsed.targetWeight !== null ? parsed.targetWeight : '',
            duration: parsed.duration !== undefined && parsed.duration !== null ? parsed.duration : '',
            height: parsed.height !== undefined && parsed.height !== null ? parsed.height : '',
            age: parsed.age !== undefined && parsed.age !== null ? parsed.age : '',
            activityLevel: parsed.activityLevel !== undefined && parsed.activityLevel !== null ? parsed.activityLevel : 1.55,
            currentDay: parsed.currentDay !== undefined && parsed.currentDay !== null ? parsed.currentDay : 1,
            prSquatAllTime: parsed.prSquatAllTime !== undefined && parsed.prSquatAllTime !== null ? parsed.prSquatAllTime : '',
            prSquatRecent: parsed.prSquatRecent !== undefined && parsed.prSquatRecent !== null ? parsed.prSquatRecent : '',
            prBenchAllTime: parsed.prBenchAllTime !== undefined && parsed.prBenchAllTime !== null ? parsed.prBenchAllTime : '',
            prBenchRecent: parsed.prBenchRecent !== undefined && parsed.prBenchRecent !== null ? parsed.prBenchRecent : '',
            prDeadliftAllTime: parsed.prDeadliftAllTime !== undefined && parsed.prDeadliftAllTime !== null ? parsed.prDeadliftAllTime : '',
            prDeadliftRecent: parsed.prDeadliftRecent !== undefined && parsed.prDeadliftRecent !== null ? parsed.prDeadliftRecent : '',
            foods: parsed.foods !== undefined && parsed.foods !== null ? parsed.foods : DEFAULT_FOODS_BULK,
            meals: parsed.meals !== undefined && parsed.meals !== null ? parsed.meals : DEFAULT_MEALS.bulk,
            workouts: parsed.workouts !== undefined && parsed.workouts !== null ? parsed.workouts : UNIFIED_WORKOUTS,
            weightLogs: parsed.weightLogs !== undefined && parsed.weightLogs !== null ? parsed.weightLogs : DEFAULT_WEIGHT_LOGS,
            volumeLogs: parsed.volumeLogs !== undefined && parsed.volumeLogs !== null ? parsed.volumeLogs : DEFAULT_VOLUME_LOGS
          });
        } catch (e) {
          console.error("Gagal parse fitness plan state", e);
        }
      }
      setIsLoaded(true);
    }
  }, [user]);

  // Debounced cloud fitness plan upsert
  useEffect(() => {
    if (!user || !isLoadedStore) return;

    const handler = setTimeout(async () => {
      try {
        await supabase.from('fitness_plan').upsert({
          user_id: user.id,
          phase,
          start_weight: startWeight === '' ? null : Number(startWeight),
          target_weight: targetWeight === '' ? null : Number(targetWeight),
          duration: duration === '' ? null : Number(duration),
          height: height === '' ? null : Number(height),
          age: age === '' ? null : Number(age),
          activity_level: activityLevel === '' ? null : Number(activityLevel),
          current_day: currentDay === '' ? null : Number(currentDay),
          pr_squat_all_time: prSquatAllTime === '' ? null : Number(prSquatAllTime),
          pr_squat_recent: prSquatRecent === '' ? null : Number(prSquatRecent),
          pr_bench_all_time: prBenchAllTime === '' ? null : Number(prBenchAllTime),
          pr_bench_recent: prBenchRecent === '' ? null : Number(prBenchRecent),
          pr_deadlift_all_time: prDeadliftAllTime === '' ? null : Number(prDeadliftAllTime),
          pr_deadlift_recent: prDeadliftRecent === '' ? null : Number(prDeadliftRecent),
          foods,
          meals,
          workouts
        });
      } catch (err) {
        console.error("Gagal save fitness plan ke cloud", err);
      }
    }, 1000);

    return () => clearTimeout(handler);
  }, [
    user,
    isLoadedStore,
    phase,
    startWeight,
    targetWeight,
    duration,
    height,
    age,
    activityLevel,
    currentDay,
    prSquatAllTime,
    prSquatRecent,
    prBenchAllTime,
    prBenchRecent,
    prDeadliftAllTime,
    prDeadliftRecent,
    foods,
    meals,
    workouts
  ]);

  // Hitung berat badan saat ini (logs terbaru, jika kosong ambil berat awal)
  const currentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight : startWeight;

  // BMR & TDEE
  const bmr = (10 * currentWeight) + (6.25 * height) - (5 * age) + 5;
  const tdee = Math.round(bmr * activityLevel);
  
  // Target nutrisi otomatis terkunci
  let calculatedCalories = tdee;
  let calculatedProtein = Math.round(currentWeight * 1.8);
  if (phase === 'bulk') {
    calculatedCalories = tdee + 400;
    calculatedProtein = Math.round(currentWeight * 2.0);
  } else if (phase === 'cut') {
    calculatedCalories = tdee - 500;
    calculatedProtein = Math.round(currentWeight * 2.2);
  } else if (phase === 'maintain') {
    calculatedCalories = tdee;
    calculatedProtein = Math.round(currentWeight * 1.8);
  }

  // Helper to map food names to specific keys
  const getFoodKey = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('telur')) return 'telur';
    if (lower.includes('susu')) return 'susu';
    if (lower.includes('kacang hijau')) return 'kacang_hijau';
    if (lower.includes('oatmeal')) return 'oatmeal';
    if (lower.includes('dada ayam') || lower.includes('chicken breast') || (lower.includes('ayam') && !lower.includes('telur'))) return 'ayam';
    return null;
  };

  // Helper to calculate daily quantity in Kg/Liter based on scientific nutrition targets
  const getFoodCalculatedQty = (key, calorieTarget, proteinTarget) => {
    // We calibrate the baseline quantities using the default 61kg bodyweight targets:
    // Calorie Baseline = 2760 kcal (Bulk), Protein Baseline = 122g (Bulk)
    switch (key) {
      case 'telur':
        // Baseline: 6 eggs = 0.375 Kg for 122g protein target
        return (proteinTarget / 122) * 0.375;
      case 'susu':
        // Baseline: 500 ml = 0.50 Liter for 2760 kcal target
        return (calorieTarget / 2760) * 0.50;
      case 'kacang_hijau':
        // Baseline: 100g = 0.10 Kg for 122g protein target
        return (proteinTarget / 122) * 0.10;
      case 'oatmeal':
        // Baseline: 100g = 0.10 Kg for 2760 kcal target
        return (calorieTarget / 2760) * 0.10;
      case 'ayam':
        // Baseline: 200g = 0.20 Kg for 122g protein target
        return (proteinTarget / 122) * 0.20;
      default:
        return 1;
    }
  };

  const getFoodQty = (food) => {
    const key = getFoodKey(food.name);
    if (key) {
      return getFoodCalculatedQty(key, calculatedCalories, calculatedProtein);
    }
    return food.qty || 1;
  };

  const getFoodQtyLabel = (key, qty) => {
    switch (key) {
      case 'telur':
        return `${qty.toFixed(3)} Kg (~${Math.round(qty * 16)} butir)`;
      case 'susu':
        return `${qty.toFixed(2)} Liter (~${(qty * 4).toFixed(1)} gelas)`;
      case 'kacang_hijau':
        return `${qty.toFixed(3)} Kg (~${Math.round(qty * 1000)} g)`;
      case 'oatmeal':
        return `${qty.toFixed(3)} Kg (~${Math.round(qty * 1000)} g)`;
      case 'ayam':
        return `${qty.toFixed(3)} Kg (~${Math.round(qty * 1000)} g)`;
      default:
        return `${qty} Porsi`;
    }
  };

  // Ganti fase program
  const handlePhaseChange = (newPhase) => {
    setPhase(newPhase);
    let defaultFoods = DEFAULT_FOODS_BULK;
    let defaultMeals = DEFAULT_MEALS.bulk;

    if (newPhase === 'cut') {
      defaultFoods = DEFAULT_FOODS_CUT;
      defaultMeals = DEFAULT_MEALS.cut;
    } else if (newPhase === 'maintain') {
      defaultFoods = DEFAULT_FOODS_BULK;
      defaultMeals = DEFAULT_MEALS.maintain;
    }

    setFoods(defaultFoods);
    setMeals(defaultMeals);

    saveState({
      phase: newPhase,
      foods: defaultFoods,
      meals: defaultMeals
    });

    addFloatingText(`Fase: ${newPhase.toUpperCase()}`, 'system');
  };

  // Menghitung beban program 5-hari berbasis PR 1RM recent tested
  const calculateWeightsFromPR = (workoutData, squat, bench, dead) => {
    const updated = { ...workoutData };
    Object.keys(updated).forEach(dayKey => {
      updated[dayKey].exercises = updated[dayKey].exercises.map(ex => {
        let weight = ex.weight;
        const name = ex.name.toLowerCase();
        
        if (ex.type === 'main') {
          if (name.includes('squat')) {
            if (name.includes('front')) {
              weight = Math.round(squat * 0.50); // 50%
            } else if (name.includes('heavy') || name.includes('top set')) {
              weight = Math.round(squat * 0.82);
            } else {
              weight = Math.round(squat * 0.75); // 75%
            }
          } else if (name.includes('bench') || name.includes('press')) {
            if (name.includes('spoto')) {
              weight = Math.round(bench * 0.60); // 60%
            } else if (name.includes('top set') || name.includes('heavy')) {
              weight = Math.round(bench * 0.85);
            } else {
              weight = Math.round(bench * 0.65); // 65%
            }
          } else if (name.includes('deadlift') || name.includes('rdl')) {
            if (name.includes('paused')) {
              weight = Math.round(dead * 0.70); // Paused sumo/conv
            } else if (name.includes('deficit')) {
              weight = Math.round(dead * 0.65); // Deficit
            } else if (name.includes('rdl') || name.includes('romanian')) {
              weight = Math.round(dead * 0.50); // RDL 50%
            } else if (name.includes('top set') || name.includes('heavy')) {
              weight = Math.round(dead * 0.875);
            } else {
              weight = Math.round(dead * 0.75); // 75%
            }
          }
        }
        return { ...ex, weight };
      });
    });
    return updated;
  };

  const applyPRWeightsToWorkouts = () => {
    const updated = calculateWeightsFromPR(workouts, prSquatRecent, prBenchRecent, prDeadliftRecent);
    setWorkouts(updated);
    saveState({ workouts: updated });
    addFloatingText('Beban latihan terupdate berbasis PR 1RM!', 'levelup');
  };

  // --- LOGIKA BUDGET & SINKRONISASI KEUANGAN ---
  const handleAddFood = (e) => {
    e.preventDefault();
    if (!newFoodName.trim() || !newFoodPrice) return;
    const price = parseInt(newFoodPrice, 10);
    const newFood = {
      id: 'f_' + Date.now(),
      name: newFoodName,
      price,
      qty: 1
    };
    const updated = [...foods, newFood];
    setFoods(updated);
    setNewFoodName('');
    setNewFoodPrice('');
    saveState({ foods: updated });
    addFloatingText('Makanan ditambahkan', 'system');
  };

  const handleDeleteFood = (id) => {
    const updated = foods.filter(f => f.id !== id);
    setFoods(updated);
    saveState({ foods: updated });
  };

  const handleFoodQtyChange = (id, newQty) => {
    if (newQty < 0) return;
    const updated = foods.map(f => f.id === id ? { ...f, qty: Number(newQty) } : f);
    setFoods(updated);
    saveState({ foods: updated });
  };

  const dailyBudgetTotal = Math.round(foods.reduce((sum, f) => sum + (f.price * getFoodQty(f)), 0));
  const weeklyBudgetTotal = dailyBudgetTotal * 7;
  const monthlyBudgetTotal = dailyBudgetTotal * 30;

  // Sinkronisasi Anggaran Fitnes ke Treasury Utama (Page 1)
  const handleSyncBudgetToTreasury = () => {
    const existingTx = financeTransactions.find(t => t.description === "💸 [Fitnes] Total Anggaran Bulanan");
    if (existingTx) {
      deleteTransaction(existingTx.id);
    }
    if (monthlyBudgetTotal > 0) {
      addTransaction("💸 [Fitnes] Total Anggaran Bulanan", monthlyBudgetTotal, "expense", "needs");
      addFloatingText("Anggaran Fitnes disinkronkan ke Treasury!", "gold");
    } else {
      addFloatingText("Anggaran makanan fitnes kosong!", "damage");
    }
  };

  // Cek Status Keuangan Treasury Utama untuk Info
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

  // --- LOGIKA MEAL CHECKLIST & XP SINKRON ---
  const handleMealCheck = (id) => {
    const updated = meals.map(m => {
      if (m.id === id) {
        const nextState = !m.checked;
        if (nextState) {
          // Panggil fungsi global yang sinkron secara penuh
          addRewardsToCharacter(15, 5);
        }
        return { ...m, checked: nextState };
      }
      return m;
    });
    setMeals(updated);
    saveState({ meals: updated });
  };

  const resetDailyMeals = () => {
    const updated = meals.map(m => ({ ...m, checked: false }));
    setMeals(updated);
    saveState({ meals: updated });
    addFloatingText('Jadwal makanan direset', 'system');
  };

  // --- WORKOUT EDITOR ---
  const startEditingExercise = (ex) => {
    setEditingExerciseId(ex.id);
    setEditName(ex.name);
    setEditSets(ex.sets);
    setEditReps(ex.reps);
    setEditWeight(ex.weight);
    setEditType(ex.type || 'accessory');
  };

  const cancelEditingExercise = () => {
    setEditingExerciseId(null);
  };

  const saveEditedExercise = (exId) => {
    const updated = { ...workouts };
    updated[activeWorkoutDay].exercises = updated[activeWorkoutDay].exercises.map(ex => 
      ex.id === exId ? { 
        ...ex, 
        name: editName, 
        sets: Number(editSets), 
        reps: editReps, 
        weight: Number(editWeight), 
        type: editType 
      } : ex
    );
    setWorkouts(updated);
    setEditingExerciseId(null);
    saveState({ workouts: updated });
    addFloatingText('Latihan diperbarui', 'system');
  };

  const deleteExercise = (exId) => {
    const updated = { ...workouts };
    updated[activeWorkoutDay].exercises = updated[activeWorkoutDay].exercises.filter(ex => ex.id !== exId);
    setWorkouts(updated);
    saveState({ workouts: updated });
    addFloatingText('Latihan dihapus', 'system');
  };

  const addExercise = (e) => {
    e.preventDefault();
    if (!addName.trim()) return;
    const newEx = {
      id: 'ex_' + Date.now(),
      name: addName,
      sets: Number(addSets),
      reps: addReps,
      weight: Number(addWeight),
      type: addType,
      completed: false
    };
    const updated = { ...workouts };
    updated[activeWorkoutDay].exercises = [...updated[activeWorkoutDay].exercises, newEx];
    setWorkouts(updated);
    setAddName('');
    setAddSets(3);
    setAddReps('10');
    setAddWeight(0);
    setAddType('accessory');
    saveState({ workouts: updated });
    addFloatingText('Latihan ditambahkan!', 'system');
  };

  // --- COACHING VALIDATOR ENGINE ---
  const validateWorkout = () => {
    const exercises = workouts[activeWorkoutDay]?.exercises || [];
    const issues = [];

    if (exercises.length === 0) {
      return { approved: false, issues: ["Belum ada latihan pada sesi hari ini. Tambahkan gerakan untuk memulai."] };
    }

    const hasMainLift = exercises.some(ex => ex.type === 'main');
    if (!hasMainLift) {
      issues.push("Hari latihan ini tidak memiliki gerakan utama (Main Lift). Angkatan compound berat (Squat, Bench, atau Deadlift) sangat penting untuk kekuatan.");
    }

    exercises.forEach(ex => {
      if (ex.type === 'main') {
        const repsNum = parseInt(ex.reps, 10);
        if (!isNaN(repsNum) && repsNum > 10) {
          issues.push(`Latihan utama [${ex.name}] memiliki repetisi terlalu tinggi (${ex.reps} reps). Untuk kekuatan/powerlifting coaching, gunakan rentang 3-8 repetisi.`);
        }
      }
    });

    exercises.forEach(ex => {
      if (ex.type === 'accessory') {
        const repsNum = parseInt(ex.reps, 10);
        if (!isNaN(repsNum) && (repsNum < 8 || repsNum > 20)) {
          issues.push(`Latihan aksesoris [${ex.name}] di luar rentang ideal hypertrophy coaching (${ex.reps} reps). Gunakan rentang 8-15 reps.`);
        }
      }
    });

    exercises.forEach(ex => {
      if (ex.type === 'fst7') {
        if (ex.sets !== 7) {
          issues.push(`Latihan FST-7 [${ex.name}] diset sebanyak ${ex.sets} set. Sesuai anjuran Hany Rambod, finisher FST-7 wajib memiliki tepat 7 set.`);
        }
      }
    });

    return {
      approved: issues.length === 0,
      issues
    };
  };

  const validationResult = validateWorkout();

  const handleCompleteWorkoutDay = async () => {
    const exercises = workouts[activeWorkoutDay].exercises;
    const completedExercises = exercises.filter(ex => ex.completed);
    
    if (completedExercises.length === 0) {
      addFloatingText('❌ Selesaikan minimal 1 latihan!', 'damage');
      return;
    }

    // Hitung tonnage harian
    let dailyVolume = 0;
    completedExercises.forEach(ex => {
      const repsNum = parseInt(ex.reps, 10) || 10;
      dailyVolume += (ex.sets * repsNum * ex.weight);
    });

    // Panggil fungsi global yang sinkron secara penuh
    addRewardsToCharacter(60, 25);
    addFloatingText(`+${dailyVolume.toLocaleString()} kg Total Volume!`, 'xp');

    const newVolLog = {
      day: currentDay,
      volume: dailyVolume,
      date: new Date().toISOString().split('T')[0]
    };
    const updatedVolLogs = [...volumeLogs.filter(l => l.day !== currentDay), newVolLog].sort((a, b) => a.day - b.day);
    setVolumeLogs(updatedVolLogs);

    const updatedWorkouts = { ...workouts };
    updatedWorkouts[activeWorkoutDay].exercises = updatedWorkouts[activeWorkoutDay].exercises.map(ex => {
      if (ex.completed && ex.type === 'main') {
        return { ...ex, weight: ex.weight + 2.5, completed: false };
      }
      return { ...ex, completed: false };
    });

    setWorkouts(updatedWorkouts);
    
    if (user) {
      try {
        await supabase.from('volume_logs').upsert({
          user_id: user.id,
          day: currentDay,
          volume: dailyVolume,
          date: newVolLog.date
        });
      } catch (err) {
        console.error("Gagal menyimpan log volume ke cloud", err);
      }
    }
  };

  const handleToggleExerciseComplete = (exId) => {
    const updated = { ...workouts };
    updated[activeWorkoutDay].exercises = updated[activeWorkoutDay].exercises.map(ex => {
      if (ex.id === exId) {
        const nextCompleted = !ex.completed;
        if (nextCompleted) {
          addRewardsToCharacter(10, 2);
        }
        return { ...ex, completed: nextCompleted };
      }
      return ex;
    });
    setWorkouts(updated);
    saveState({ workouts: updated });
  };

  // --- LOGIKA PROGRESS & WEIGHT GRAPH ---
  const handleAddWeightLog = async (e) => {
    e.preventDefault();
    if (!newWeight || !newWeightDay) return;
    const w = parseFloat(newWeight);
    const day = parseInt(newWeightDay, 10);
    const newLog = {
      day,
      weight: w,
      date: new Date().toISOString().split('T')[0]
    };
    
    const updated = [...weightLogs.filter(l => l.day !== day), newLog].sort((a, b) => a.day - b.day);
    setWeightLogs(updated);
    setNewWeight('');
    
    if (day > currentDay) {
      setCurrentDay(day);
    }
    
    if (user) {
      try {
        await supabase.from('weight_logs').upsert({
          user_id: user.id,
          day,
          weight: w,
          date: newLog.date
        });
      } catch (err) {
        console.error("Gagal menyimpan log berat badan ke cloud", err);
      }
    }
    
    addFloatingText(`Log berat badan hari ke-${day} disimpan`, 'system');
  };

  const handleDeleteWeightLog = async (day) => {
    const updated = weightLogs.filter(l => l.day !== day);
    setWeightLogs(updated);
    saveState({ weightLogs: updated });

    if (user) {
      try {
        await supabase.from('weight_logs').delete().eq('day', day).eq('user_id', user.id);
      } catch (err) {
        console.error("Gagal menghapus log berat badan dari cloud", err);
      }
    }
  };

  // Data Grafik
  const minW = Math.min(startWeight, targetWeight, ...weightLogs.map(l => l.weight)) - 1;
  const maxW = Math.max(startWeight, targetWeight, ...weightLogs.map(l => l.weight)) + 1;
  const weightDiff = maxW - minW || 1;

  const getWeightX = (d) => (d / duration) * 500;
  const getWeightY = (w) => (1 - (w - minW) / weightDiff) * 150;

  const targetLinePath = `M ${getWeightX(0)} ${getWeightY(startWeight)} L ${getWeightX(duration)} ${getWeightY(targetWeight)}`;
  const actualPoints = weightLogs.map(l => ({ x: getWeightX(l.day), y: getWeightY(l.weight), ...l }));
  const actualLinePath = actualPoints.length > 0 
    ? `M ${actualPoints[0].x} ${actualPoints[0].y} ` + actualPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const maxVol = volumeLogs.length > 0 ? Math.max(...volumeLogs.map(v => v.volume)) : 5000;
  const minVol = 0;
  const volDiff = maxVol - minVol || 1;

  const getVolX = (d) => (d / duration) * 500;
  const getVolY = (v) => (1 - (v - minVol) / volDiff) * 150;

  const volumePoints = volumeLogs.map(l => ({ x: getVolX(l.day), y: getVolY(l.volume), ...l }));
  const volumeLinePath = volumePoints.length > 0
    ? `M ${volumePoints[0].x} ${volumePoints[0].y} ` + volumePoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const getEvaluationTip = () => {
    const pct = (currentDay / duration) * 100;
    if (phase === 'bulk') {
      if (pct <= 30) {
        return "Fase Awal (Fokus Adaptasi Makanan & Teknik PR): Pastikan Susu UHT langsung dihabiskan dalam 24 jam agar tidak basi. Jalankan program dengan beban stabil (~75% 1RM) untuk membangun sirkulasi sendi.";
      } else if (pct <= 70) {
        return "Fase Menengah (Kekuatan & Overload): Angkatan squat/deadlift harus naik stabil (+2.5 kg). Gunakan asisten overload untuk mencatat tonnage harian.";
      } else {
        return "Fase Akhir (Target 68 kg): Dorong target volume beban sekeras mungkin. Tambahkan 1 butir telur rebus ekstra jika progres berat badan stagnan.";
      }
    } else {
      if (pct <= 30) {
        return "Fase Defisit Kalori (Cutting Awal): Target kalori dihitung otomatis turun. Tahan intensitas angkatan utama agar tidak terjadi penyusutan otot.";
      } else if (pct <= 70) {
        return "Fase Cutting Menengah: Volume latihan tinggi membantu membakar sisa cadangan lemak. Terapkan angkatan dengan repetisi tinggi untuk detail serat otot.";
      } else {
        return "Fase Kering (Cutting Akhir): Jaga asupan air dan protein tinggi (2.2x BB). Bersiaplah menyentuh target berat badan ramping Anda.";
      }
    }
  };

  return (
    <div className={`w-full min-w-0 overflow-hidden p-6 md:p-10 space-y-8 transition-colors duration-500 text-left ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Top Banner Navigation */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-stone-100 dark:border-stone-850 pb-5">
        <div>
          <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block">
            Fitness Blueprint Hub
          </span>
          <h2 className="text-base font-bold text-stone-800 dark:text-stone-200 font-sans tracking-tight flex items-center gap-2">
            🏆 SWOLE FITNESS MASTER PLAN
          </h2>
          <p className="text-[10px] text-stone-550 mt-1 dark:text-stone-450 uppercase tracking-widest font-mono">
            Hari {currentDay} / {duration} Hari • Target {targetWeight} kg • Unified Coaching Program
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex flex-wrap gap-1 bg-stone-100/70 p-1 border border-stone-200/60 rounded-xl dark:bg-stone-950 dark:border-stone-850">
          {[
            { id: 'settings', label: '⚙️ TARGET & PR' },
            { id: 'budget', label: '📊 ANGGARAN' },
            { id: 'meals', label: '🥗 MEALS' },
            { id: 'workouts', label: '💪 LATIHAN' },
            { id: 'progress', label: '📈 PROGRES & ANALISIS' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-[9px] font-bold tracking-wider rounded-lg transition-all ${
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

      {/* 1. SETTINGS & PR TAB */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in w-full min-w-0 overflow-hidden">
          
          <div className="lg:col-span-7 space-y-6 w-full min-w-0 overflow-hidden">
            
            {/* Phase Selector */}
            <div className="p-5 border border-stone-200/85 rounded-2xl bg-stone-50/40 dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Pilih Fase Kebugaran Anda</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'bulk', label: '📈 BULKING', desc: 'Saran Surplus' },
                  { id: 'cut', label: '📉 CUTTING', desc: 'Saran Defisit' },
                  { id: 'maintain', label: '⚖️ MAINTENANCE', desc: 'Saran Kalori TDEE' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => handlePhaseChange(p.id)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      phase === p.id 
                        ? 'border-stone-500 bg-white shadow-sm dark:bg-stone-800 dark:border-stone-600' 
                        : 'border-stone-200 hover:bg-stone-100/50 dark:border-stone-850 dark:hover:bg-stone-900/50'
                    }`}
                  >
                    <span className="text-[10px] font-bold block">{p.label}</span>
                    <span className="text-[8px] text-stone-400 mt-1 block font-medium">{p.desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="p-5 border border-stone-200/85 rounded-2xl bg-stone-50/40 dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">PROFIL REKOR KEKUATAN (PR 1RM)</span>
                <button 
                  onClick={applyPRWeightsToWorkouts}
                  className="px-2.5 py-1 bg-stone-800 text-stone-550 text-[9px] font-bold rounded-lg hover:bg-stone-700 dark:bg-stone-200 dark:text-stone-900 dark:hover:bg-stone-100"
                >
                  🚀 Terapkan Beban ke Program
                </button>
              </div>

              <div className="space-y-4 text-xs">
              {/* Squat PR */}
              <div className="p-3 bg-white border border-stone-200 rounded-xl dark:bg-stone-900/40 dark:border-stone-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <span className="font-bold text-stone-700 dark:text-stone-200 w-32">🦵 SQUAT PR</span>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-400 font-bold uppercase">ALL-TIME:</span>
                    <input 
                      type="number" 
                      value={prSquatAllTime} 
                      onChange={(e) => handleNumberChange(setPrSquatAllTime, 'prSquatAllTime', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-450 font-bold uppercase">BARU:</span>
                    <input 
                      type="number" 
                      value={prSquatRecent} 
                      onChange={(e) => handleNumberChange(setPrSquatRecent, 'prSquatRecent', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                </div>
              </div>

              {/* Bench PR */}
              <div className="p-3 bg-white border border-stone-200 rounded-xl dark:bg-stone-900/40 dark:border-stone-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <span className="font-bold text-stone-700 dark:text-stone-200 w-32">💪 BENCH PR</span>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-400 font-bold uppercase">ALL-TIME:</span>
                    <input 
                      type="number" 
                      value={prBenchAllTime} 
                      onChange={(e) => handleNumberChange(setPrBenchAllTime, 'prBenchAllTime', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-450 font-bold uppercase">BARU:</span>
                    <input 
                      type="number" 
                      value={prBenchRecent} 
                      onChange={(e) => handleNumberChange(setPrBenchRecent, 'prBenchRecent', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                </div>
              </div>

              {/* Deadlift PR */}
              <div className="p-3 bg-white border border-stone-200 rounded-xl dark:bg-stone-900/40 dark:border-stone-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <span className="font-bold text-stone-700 dark:text-stone-200 w-32">💀 DEADLIFT PR</span>
                <div className="flex gap-2 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-400 font-bold uppercase">ALL-TIME:</span>
                    <input 
                      type="number" 
                      value={prDeadliftAllTime} 
                      onChange={(e) => handleNumberChange(setPrDeadliftAllTime, 'prDeadliftAllTime', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] text-stone-450 font-bold uppercase">BARU:</span>
                    <input 
                      type="number" 
                      value={prDeadliftRecent} 
                      onChange={(e) => handleNumberChange(setPrDeadliftRecent, 'prDeadliftRecent', e.target.value)}
                      className="w-16 p-1 border text-center rounded bg-stone-50 font-mono dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-stone-850"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

            {/* Parameter Fisik */}
            <div className="p-5 border border-stone-200/85 rounded-2xl bg-stone-50/40 dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Parameter Fisik Kalkulator Nutrisi</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Tinggi Badan (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => handleNumberChange(setHeight, 'height', e.target.value)}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Umur (Tahun)</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => handleNumberChange(setAge, 'age', e.target.value)}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Durasi Program (Hari)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => handleNumberChange(setDuration, 'duration', e.target.value)}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Berat Awal (kg)</label>
                  <input
                    type="number"
                    value={startWeight}
                    onChange={(e) => handleNumberChange(setStartWeight, 'startWeight', e.target.value)}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Berat Target (kg)</label>
                  <input
                    type="number"
                    value={targetWeight}
                    onChange={(e) => handleNumberChange(setTargetWeight, 'targetWeight', e.target.value)}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-3">
                  <label className="text-[9px] font-bold text-stone-450 uppercase">Tingkat Aktivitas Harian</label>
                  <select
                    value={activityLevel}
                    onChange={(e) => { setActivityLevel(Number(e.target.value)); saveState({ activityLevel: Number(e.target.value) }); }}
                    className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100"
                  >
                    <option value="1.2">🛋️ Sedentary (Sedikit bergerak / tidak olahraga)</option>
                    <option value="1.375">🚶 Lightly Active (Olahraga ringan 1-3 hari/minggu)</option>
                    <option value="1.55">🏃 Moderately Active (Olahraga sedang 3-5 hari/minggu)</option>
                    <option value="1.725">🏋️ Very Active (Olahraga berat 6-7 hari/minggu)</option>
                    <option value="1.9">🔥 Extra Active (Pekerja fisik berat & latihan ganda)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Summary Info */}
          <div className="lg:col-span-5 space-y-6 w-full min-w-0 overflow-hidden">
            
            {/* Scientific Nutrition Result Card */}
            <div className="p-6 border border-stone-250/70 bg-gradient-to-tr from-stone-50 to-stone-100/50 rounded-2xl dark:from-stone-900 dark:to-stone-950 dark:border-stone-800">
              <div className="flex justify-between items-center">
                <span className="text-[8px] uppercase tracking-wider font-bold text-stone-450 block">MIFFLIN-ST JEOR NUTRITION CALC</span>
                <span className="p-1 px-2 border rounded-full bg-white text-[8px] font-bold text-stone-500 uppercase dark:bg-stone-900 dark:border-stone-800">Terkunci Ilmiah</span>
              </div>
              
              <div className="mt-4">
                <h3 className="text-xl font-bold font-sans text-stone-800 dark:text-stone-200">
                  {calculatedCalories} kcal
                </h3>
                <p className="text-[10px] text-stone-450 font-medium mt-1 uppercase">
                  Target Protein Harian: <span className="font-bold text-stone-700 dark:text-stone-300">{calculatedProtein}g</span>
                </p>
              </div>

              <div className="minimal-divider my-4" />

              <div className="grid grid-cols-2 gap-4 text-[10px]">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block">Basal Metabolic Rate (BMR)</span>
                  <span className="font-mono font-bold text-stone-700 dark:text-stone-350">{Math.round(bmr)} kcal</span>
                </div>
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-stone-400 font-bold block">Total Energy Exp (TDEE)</span>
                  <span className="font-mono font-bold text-stone-700 dark:text-stone-350">{tdee} kcal</span>
                </div>
              </div>

              <div className="p-3 bg-stone-100 rounded-xl mt-4 dark:bg-stone-900/60 text-[9px] text-stone-450 leading-relaxed">
                ℹ️ Target kalori dan protein dikalkulasi otomatis dari parameter fisik Anda. Input manual dikunci untuk menjaga ketepatan program kebugaran.
              </div>
            </div>

            {/* Performance Gap Tracker */}
            <div className="p-6 border border-stone-250/70 bg-gradient-to-tr from-stone-50 to-stone-100/50 rounded-2xl dark:from-stone-900 dark:to-stone-950 dark:border-stone-800">
              <span className="text-[8px] uppercase tracking-wider font-bold text-stone-450 block">PERFORMANCE RECOVERY TARGET</span>
              
              <div className="mt-4 space-y-3 text-xs">
                <div>
                  <div className="flex justify-between text-[10px] text-stone-500 font-semibold mb-1">
                    <span>Squat Defisit ({prSquatRecent} / {prSquatAllTime} kg)</span>
                    <span className="font-mono">-{prSquatAllTime - prSquatRecent} kg</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden dark:bg-stone-800">
                    <div className="h-full bg-stone-500 rounded-full" style={{ width: `${(prSquatRecent / prSquatAllTime) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-stone-500 font-semibold mb-1">
                    <span>Bench Defisit ({prBenchRecent} / {prBenchAllTime} kg)</span>
                    <span className="font-mono">-{prBenchAllTime - prBenchRecent} kg</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden dark:bg-stone-800">
                    <div className="h-full bg-stone-500 rounded-full" style={{ width: `${(prBenchRecent / prBenchAllTime) * 100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[10px] text-stone-500 font-semibold mb-1">
                    <span>Deadlift Defisit ({prDeadliftRecent} / {prDeadliftAllTime} kg)</span>
                    <span className="font-mono">-{prDeadliftAllTime - prDeadliftRecent} kg</span>
                  </div>
                  <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden dark:bg-stone-800">
                    <div className="h-full bg-stone-500 rounded-full" style={{ width: `${(prDeadliftRecent / prDeadliftAllTime) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BUDGET TAB & FINANCE SYNC */}
      {activeTab === 'budget' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in w-full min-w-0 overflow-hidden">
          
          {/* Chart & Treasury Status Column */}
          <div className="lg:col-span-5 space-y-6 w-full min-w-0 overflow-hidden">
            
            {/* Treasury Sync Status Card */}
            <div className="p-5 border border-stone-250/70 bg-gradient-to-tr from-stone-50 to-stone-100/50 rounded-2xl dark:from-stone-900 dark:to-stone-950 dark:border-stone-850">
              <span className="text-[8px] uppercase tracking-wider font-bold text-stone-450 block">TREASURY INTEGRATION STATUS</span>
              
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="bg-white/80 p-3 rounded-xl border border-stone-200/50 dark:bg-stone-900/60 dark:border-stone-800">
                  <span className="text-[8px] text-stone-400 font-bold block uppercase">Saldo Treasury</span>
                  <span className={`font-mono font-bold block mt-1 ${netBalance >= 0 ? 'text-emerald-650' : 'text-rose-650'}`}>
                    Rp {netBalance.toLocaleString()}
                  </span>
                </div>
                <div className="bg-white/80 p-3 rounded-xl border border-stone-200/50 dark:bg-stone-900/60 dark:border-stone-800">
                  <span className="text-[8px] text-stone-400 font-bold block uppercase">Fitnes Bulanan</span>
                  <span className="font-mono font-bold text-stone-700 dark:text-stone-300 block mt-1">
                    Rp {monthlyBudgetTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="minimal-divider my-4" />

              <button
                onClick={handleSyncBudgetToTreasury}
                className="w-full py-2.5 text-xs font-bold uppercase minimal-btn-accent flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Sinkron ke Treasury Utama
              </button>
              <p className="text-[8px] text-stone-450 text-center font-medium mt-2 leading-relaxed">
                *Menekan tombol di atas akan menyinkronkan total biaya makanan fitnes bulanan (Rp {monthlyBudgetTotal.toLocaleString()}) langsung ke tabel catatan Halaman 1 sebagai pengeluaran utama.
              </p>
            </div>

            {/* Budget Totals HUD */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 bg-stone-50/70 border border-stone-200 rounded-xl dark:bg-stone-900/20 dark:border-stone-800">
                <span className="text-[8px] text-stone-400 font-bold block uppercase">Harian</span>
                <span className="font-mono font-bold text-[11px] text-stone-800 dark:text-stone-200 block mt-1">
                  Rp {dailyBudgetTotal.toLocaleString()}
                </span>
              </div>
              <div className="p-4 bg-stone-50/70 border border-stone-200 rounded-xl dark:bg-stone-900/20 dark:border-stone-800">
                <span className="text-[8px] text-stone-400 font-bold block uppercase">Mingguan</span>
                <span className="font-mono font-bold text-[11px] text-stone-800 dark:text-stone-200 block mt-1">
                  Rp {weeklyBudgetTotal.toLocaleString()}
                </span>
              </div>
              <div className="p-4 bg-stone-50/70 border border-stone-200 rounded-xl dark:bg-stone-900/20 dark:border-stone-800">
                <span className="text-[8px] text-stone-400 font-bold block uppercase">Bulanan</span>
                <span className="font-mono font-bold text-[11px] text-stone-800 dark:text-stone-200 block mt-1">
                  Rp {monthlyBudgetTotal.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Form & List Column */}
          <div className="lg:col-span-7 space-y-6 w-full min-w-0 overflow-hidden">
            {/* Add custom food form */}
            <form onSubmit={handleAddFood} className="p-5 border border-stone-200 bg-stone-50/40 rounded-2xl dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Tambah / Sesuaikan Anggaran Makanan</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newFoodName}
                  onChange={(e) => setNewFoodName(e.target.value)}
                  placeholder="Nama makanan (contoh: Dada Ayam 200g)"
                  className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-800"
                />
                <input
                  type="number"
                  required
                  value={newFoodPrice}
                  onChange={(e) => setNewFoodPrice(e.target.value)}
                  placeholder="Harga per porsi (Rp)"
                  className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-800 font-mono"
                />
              </div>
              <button type="submit" className="w-full py-2.5 text-xs font-bold uppercase minimal-btn-accent">
                Tambah Anggaran Baru
              </button>
            </form>

            {/* Foods Table list */}
            <div className="space-y-3">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Daftar Anggaran Belanja</span>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {foods.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">Belum ada bahan makanan yang terdaftar.</p>
                ) : (
                  foods.map((food) => {
                    const key = getFoodKey(food.name);
                    const qty = getFoodQty(food);
                    const isAuto = !!key;
                    
                    return (
                      <div key={food.id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-stone-50/50 p-4 rounded-xl border border-stone-200 dark:bg-stone-900/20 dark:border-stone-800 gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-stone-750 dark:text-stone-250">{food.name}</span>
                            {isAuto && (
                              <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 text-[8px] font-bold rounded uppercase tracking-wider flex items-center gap-0.5">
                                <Sparkles className="w-2.5 h-2.5" /> Auto
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] text-stone-450 font-mono block">
                            Harga: Rp {food.price.toLocaleString()} / {isAuto ? (key === 'susu' ? 'Liter' : 'Kg') : 'porsi'}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                          <div className="flex items-center gap-2">
                            <label className="text-[8px] uppercase font-bold text-stone-400">Porsi:</label>
                            {isAuto ? (
                              <span className="font-mono font-bold text-stone-750 dark:text-stone-300 bg-stone-100/60 dark:bg-stone-900 px-2.5 py-1 rounded-lg border border-stone-200/40">
                                {getFoodQtyLabel(key, qty)}
                              </span>
                            ) : (
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={food.qty}
                                onChange={(e) => handleFoodQtyChange(food.id, e.target.value)}
                                className="w-16 p-1 border border-stone-200 text-center rounded bg-white dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono text-stone-850"
                              />
                            )}
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-stone-800 dark:text-stone-200 w-24 text-right">
                              Rp {Math.round(food.price * qty).toLocaleString()}
                            </span>
                            <button 
                              type="button"
                              onClick={() => handleDeleteFood(food.id)} 
                              className="text-stone-400 hover:text-rose-600 transition-colors"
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
          </div>

        </div>
      )}

      {/* 3. MEALS TAB */}
      {activeTab === 'meals' && (
        <div className="space-y-6 animate-fade-in w-full min-w-0 overflow-hidden">
          <div className="flex justify-between items-center border-b border-stone-100 dark:border-stone-850 pb-3">
            <div>
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Rencana Konsumsi</span>
              <h4 className="text-xs font-bold text-stone-850 dark:text-stone-200 uppercase mt-0.5">CHECKLIST MAKANAN ANABOLIK</h4>
            </div>
            <div className="flex gap-2">
              <button onClick={resetDailyMeals} className="minimal-btn text-[10px] px-3 py-1 flex items-center gap-1">
                <RefreshCw className="w-3 h-3" /> RESET HARI
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meals.map((meal) => (
              <div 
                key={meal.id} 
                onClick={() => handleMealCheck(meal.id)}
                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 select-none ${
                  meal.checked 
                    ? 'bg-stone-50 border-stone-400 dark:bg-stone-900/30 dark:border-stone-600' 
                    : 'bg-transparent border-stone-200 hover:border-stone-400 dark:border-stone-850 dark:hover:border-stone-700'
                }`}
              >
                <div className="mt-0.5">
                  {meal.checked ? (
                    <CheckCircle2 className="w-5 h-5 text-stone-650 dark:text-stone-450" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-stone-300 dark:border-stone-700" />
                  )}
                </div>
                <div>
                  <span className="text-[8px] uppercase tracking-wider font-bold text-stone-400 block">{meal.time}</span>
                  <h4 className={`text-[13px] font-bold mt-1 font-sans ${meal.checked ? 'text-stone-400 line-through' : 'text-stone-850 dark:text-stone-100'}`}>
                    {meal.name}
                  </h4>
                  <p className="text-[9px] text-stone-450 font-medium mt-1">
                    {meal.checked ? '🎉 Selesai dicatat (+15 XP, +5 Gold)' : '💡 Klik untuk mencatat penyelesaian nutrisi'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-stone-50/70 border border-stone-200/50 rounded-2xl dark:bg-stone-900/20 dark:border-stone-800 text-[10px] text-stone-500 leading-relaxed dark:text-stone-450">
            📌 <strong>Cara Kerja Gamifikasi:</strong> Setiap kali Anda memakan porsi nutrisi yang direncanakan dan mencentangnya di atas, karakter Swole Quest Anda akan secara otomatis menerima <strong>15 XP</strong> dan <strong>5 Gold</strong>.
          </div>
        </div>
      )}

      {/* 4. WORKOUTS TAB */}
      {activeTab === 'workouts' && (
        <div className="space-y-6 animate-fade-in w-full min-w-0 overflow-hidden">
          
          {/* Days Subtabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-stone-150 dark:border-stone-800 pb-3">
            {Object.keys(workouts).map(dayKey => (
              <button
                key={dayKey}
                onClick={() => setActiveWorkoutDay(dayKey)}
                className={`px-3.5 py-1.5 text-[9px] font-bold tracking-wider rounded-lg transition-all ${
                  activeWorkoutDay === dayKey
                    ? 'bg-stone-800 text-stone-50 dark:bg-stone-200 dark:text-stone-900 font-bold shadow-sm'
                    : 'bg-stone-100 text-stone-550 hover:text-stone-800 dark:bg-stone-900/40 dark:text-stone-400 dark:hover:text-stone-250'
                }`}
              >
                HARI {dayKey.replace('day', '')}
              </button>
            ))}
          </div>

          {/* Routine Header */}
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block">Jadwal Sesi Aktif</span>
              <h3 className="text-sm font-bold text-stone-800 dark:text-stone-200 font-sans mt-0.5">
                {workouts[activeWorkoutDay]?.name}
              </h3>
            </div>

            <button 
              onClick={handleCompleteWorkoutDay}
              className="minimal-btn-accent text-[10px] py-1.5 px-4 flex items-center gap-1.5"
            >
              <Award className="w-3.5 h-3.5" /> SELESAIKAN HARI LATIHAN (+60 XP, +25 Gold & Tonnage)
            </button>
          </div>

          {/* Real-time Coaching Validator Panel */}
          <div className={`p-4 border rounded-2xl text-xs space-y-2 ${
            validationResult.approved 
              ? 'bg-emerald-50/40 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/60 dark:text-emerald-400' 
              : 'bg-amber-50/40 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/60 dark:text-amber-400'
          }`}>
            <div className="flex items-center gap-2 font-bold font-sans">
              {validationResult.approved ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Program Terverifikasi (Unified Coaching Approval)</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Coaching Warning Alert</span>
                </>
              )}
            </div>
            
            {validationResult.approved ? (
              <p className="text-[10px] text-emerald-700/90 dark:text-emerald-500/90">
                Susunan latihan Anda memenuhi standar emas Bodybuilder Coaching (Hany Rambod) & Powerlifting Coaching (Sebastian Oreb & Jamal Browner). Siap untuk memecah rekor volume!
              </p>
            ) : (
              <ul className="list-disc pl-4 text-[10px] space-y-1 text-amber-750/90 dark:text-amber-500/90">
                {validationResult.issues.map((iss, index) => (
                  <li key={index}>{iss}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Exercises Table Editor */}
          <div className="border border-stone-200 rounded-2xl overflow-hidden bg-stone-50/20 dark:border-stone-800 dark:bg-stone-900/10">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-100/60 dark:bg-stone-900/40 text-[9px] font-bold uppercase tracking-wider text-stone-450">
                    <th className="p-4 w-12 text-center">Status</th>
                    <th className="p-4">Nama Latihan</th>
                    <th className="p-4 w-20 text-center">Set</th>
                    <th className="p-4 w-20 text-center">Repetisi</th>
                    <th className="p-4 w-24 text-center">Beban (kg)</th>
                    <th className="p-4 w-32 text-center">Tipe Latihan</th>
                    <th className="p-4 w-24 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                  {workouts[activeWorkoutDay]?.exercises.map((ex) => {
                    const isEditing = editingExerciseId === ex.id;
                    
                    return (
                      <tr 
                        key={ex.id}
                        className={`transition-colors duration-150 ${
                          ex.completed 
                            ? 'bg-stone-100/40 dark:bg-stone-950/20 text-stone-400' 
                            : 'hover:bg-stone-100/20 dark:hover:bg-stone-900/5'
                        }`}
                      >
                        {/* Column 1: Complete Check */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleToggleExerciseComplete(ex.id)}
                            className="focus:outline-none"
                            disabled={isEditing}
                          >
                            {ex.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-stone-600 dark:text-stone-450 inline" />
                            ) : (
                              <div className="w-4 h-4 rounded border border-stone-300 dark:border-stone-700 inline-block" />
                            )}
                          </button>
                        </td>

                        {/* Column 2: Name */}
                        <td className="p-4 font-semibold text-stone-750 dark:text-stone-250">
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editName} 
                              onChange={(e) => setEditName(e.target.value)}
                              className="p-1 border rounded w-full bg-white text-stone-800 dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-xs"
                            />
                          ) : (
                            <div className="flex flex-col">
                              <span className={ex.completed ? 'line-through text-stone-400' : ''}>{ex.name}</span>
                              <span className="text-[8px] font-bold text-stone-400 mt-0.5 uppercase">
                                {ex.type === 'main' ? '🎯 Main Compound Lift' : ex.type === 'fst7' ? '🔥 FST-7 Finisher (7 Sets)' : '🧱 Accessory Hypertrophy'}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Column 3: Sets */}
                        <td className="p-4 text-center font-mono font-medium">
                          {isEditing ? (
                            <input 
                              type="number" 
                              value={editSets} 
                              onChange={(e) => setEditSets(e.target.value)}
                              className="p-1 border rounded w-12 text-center bg-white text-stone-800 dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-xs"
                            />
                          ) : (
                            ex.sets
                          )}
                        </td>

                        {/* Column 4: Reps */}
                        <td className="p-4 text-center font-mono font-medium">
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={editReps} 
                              onChange={(e) => setEditReps(e.target.value)}
                              className="p-1 border rounded w-16 text-center bg-white text-stone-800 dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-xs"
                            />
                          ) : (
                            ex.reps
                          )}
                        </td>

                        {/* Column 5: Weight */}
                        <td className="p-4 text-center font-mono font-medium">
                          {isEditing ? (
                            <input 
                              type="number" 
                              value={editWeight} 
                              onChange={(e) => setEditWeight(e.target.value)}
                              className="p-1 border rounded w-16 text-center bg-white text-stone-800 dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-xs"
                            />
                          ) : (
                            `${ex.weight} kg`
                          )}
                        </td>

                        {/* Column 6: Type */}
                        <td className="p-4">
                          {isEditing ? (
                            <select
                              value={editType}
                              onChange={(e) => setEditType(e.target.value)}
                              className="p-1 border rounded w-full bg-white text-stone-850 dark:bg-stone-900 dark:border-stone-850 dark:text-stone-100 text-xs"
                            >
                              <option value="main">Main Lift</option>
                              <option value="accessory">Accessory</option>
                              <option value="fst7">FST-7 Finisher</option>
                            </select>
                          ) : (
                            <span className="uppercase text-[9px] font-bold text-stone-500 bg-stone-100/80 p-1 px-2 rounded-lg dark:bg-stone-800 dark:text-stone-400">
                              {ex.type}
                            </span>
                          )}
                        </td>

                        {/* Column 7: Actions */}
                        <td className="p-4 text-center">
                          <div className="flex gap-2 justify-center">
                            {isEditing ? (
                              <>
                                <button 
                                  onClick={() => saveEditedExercise(ex.id)}
                                  className="p-1 bg-emerald-100 hover:bg-emerald-200 rounded text-emerald-800 dark:bg-emerald-950 dark:text-emerald-450"
                                  title="Simpan"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={cancelEditingExercise}
                                  className="p-1 bg-rose-100 hover:bg-rose-200 rounded text-rose-800 dark:bg-rose-950 dark:text-rose-455"
                                  title="Batal"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button 
                                  onClick={() => startEditingExercise(ex)}
                                  className="text-stone-500 hover:text-stone-800 dark:hover:text-stone-100"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button 
                                  onClick={() => deleteExercise(ex.id)}
                                  className="text-stone-400 hover:text-rose-600"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add exercise Form */}
          <form onSubmit={addExercise} className="p-5 border border-stone-200 bg-stone-50/40 rounded-2xl dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
            <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Tambah Latihan Kustom ke Sesi Hari Ini</span>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              
              <div className="sm:col-span-4 flex flex-col gap-1">
                <label className="text-[8px] font-bold text-stone-400 uppercase">Nama Latihan</label>
                <input
                  type="text"
                  required
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  placeholder="Contoh: Close-Grip Bench"
                  className="p-2 text-xs bg-white border border-stone-200 rounded-lg focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-850"
                />
              </div>

              <div className="sm:col-span-1.5 flex flex-col gap-1">
                <label className="text-[8px] font-bold text-stone-400 uppercase">Set</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={addSets}
                  onChange={(e) => setAddSets(e.target.value)}
                  className="p-2 text-xs bg-white border border-stone-200 rounded-lg text-center dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono text-stone-850"
                />
              </div>

              <div className="sm:col-span-1.5 flex flex-col gap-1">
                <label className="text-[8px] font-bold text-stone-400 uppercase">Repetisi</label>
                <input
                  type="text"
                  required
                  value={addReps}
                  onChange={(e) => setAddReps(e.target.value)}
                  placeholder="10 atau Max"
                  className="p-2 text-xs bg-white border border-stone-200 rounded-lg text-center dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono text-stone-850"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="text-[8px] font-bold text-stone-400 uppercase">Beban (kg)</label>
                <input
                  type="number"
                  required
                  value={addWeight}
                  onChange={(e) => setAddWeight(e.target.value)}
                  className="p-2 text-xs bg-white border border-stone-200 rounded-lg text-center dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono text-stone-850"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1">
                <label className="text-[8px] font-bold text-stone-400 uppercase">Klasifikasi</label>
                <select
                  value={addType}
                  onChange={(e) => setAddType(e.target.value)}
                  className="p-2 text-xs bg-white border border-stone-200 rounded-lg dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-850"
                >
                  <option value="main">Main Lift</option>
                  <option value="accessory">Accessory</option>
                  <option value="fst7">FST-7 Finisher</option>
                </select>
              </div>

              <button type="submit" className="sm:col-span-1 flex items-center justify-center p-2.5 bg-stone-850 text-white rounded-lg hover:bg-stone-750 dark:bg-stone-200 dark:text-stone-900 dark:hover:bg-stone-100" title="Tambah Latihan">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Overload Info */}
          <div className="p-5 border border-dashed border-stone-250 bg-stone-50/30 rounded-2xl dark:border-stone-850 dark:bg-stone-900/10 flex gap-3.5 items-start">
            <Info className="w-5 h-5 text-stone-500 mt-0.5 shrink-0" />
            <div className="text-[10px] leading-relaxed text-stone-550 dark:text-stone-450">
              💡 <strong>Progressive Overload Assistant:</strong> Menekan tombol <strong>"SELESAIKAN HARI LATIHAN"</strong> di atas akan secara otomatis menaikkan beban target sebesar <strong>+2.5 kg</strong> untuk sesi latihan utama (Main Lifts) yang berhasil diselesaikan, sekaligus mengkalkulasi total volume latihan (sets × reps × weight) Anda ke dalam grafik kemajuan kekuatan.
            </div>
          </div>
        </div>
      )}

      {/* 5. PROGRESS & GRAPH TAB */}
      {activeTab === 'progress' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in w-full min-w-0 overflow-hidden">
          
          {/* Graphs Column */}
          <div className="lg:col-span-7 space-y-6 w-full min-w-0 overflow-hidden">
            
            {/* Weight Trajectory Graph */}
            <div className="p-5 border border-stone-200 bg-stone-50/40 rounded-2xl dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">GRAFIK LINTASAN BERAT BADAN (kg)</span>
              
              <div className="w-full h-44 bg-white border border-stone-200/60 rounded-xl p-4 dark:bg-stone-950 dark:border-stone-900 relative">
                <svg className="w-full h-full" viewBox="0 0 500 150">
                  {[0, 37.5, 75, 112.5, 150].map(yVal => (
                    <line key={yVal} x1="0" y1={yVal} x2="500" y2={yVal} stroke="var(--border-card)" strokeWidth="0.5" strokeDasharray="3,3" />
                  ))}

                  {/* Target trajectory line */}
                  <path d={targetLinePath} fill="none" stroke="#a3b8cc" strokeWidth="1.5" strokeDasharray="4,4" />

                  {/* Actual Weight logged line */}
                  {actualLinePath && (
                    <path d={actualLinePath} fill="none" stroke="#bca380" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  )}

                  {/* Markers */}
                  {actualPoints.map((pt, idx) => (
                    <circle
                      key={idx}
                      cx={pt.x}
                      cy={pt.y}
                      r="4.0"
                      fill="#bca380"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                    />
                  ))}
                </svg>

                <div className="absolute bottom-1 left-4 right-4 flex justify-between text-[7px] font-bold text-stone-400 font-mono">
                  <span>HARI 0</span>
                  <span>HARI {Math.round(duration / 2)}</span>
                  <span>HARI {duration}</span>
                </div>

                <div className="absolute left-1 top-2 bottom-6 flex flex-col justify-between text-[7px] font-bold text-stone-400 font-mono text-left">
                  <span>{maxW.toFixed(1)} kg</span>
                  <span>{minW.toFixed(1)} kg</span>
                </div>
              </div>

              <div className="flex gap-4 text-[9px] font-bold justify-center font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 border-t border-dashed border-[#a3b8cc] inline-block" />
                  <span className="text-[#a3b8cc] uppercase">Lintasan Target ({startWeight} kg → {targetWeight} kg)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#bca380] inline-block" />
                  <span className="text-[#bca380] uppercase">Berat Aktual Anda</span>
                </div>
              </div>
            </div>

            {/* Daily Training Volume Graph (Tonnage Tracker) */}
            <div className="p-5 border border-stone-200 bg-stone-50/40 rounded-2xl dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">GRAFIK VOLUME BEBAN HARIAN (TONNAGE PROGRESSION)</span>
              
              <div className="w-full h-44 bg-white border border-stone-200/60 rounded-xl p-4 dark:bg-stone-950 dark:border-stone-900 relative">
                {volumeLogs.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-stone-400 text-[10px] italic">
                    Belum ada data volume latihan. Selesaikan latihan harian untuk merekam Tonnage beban.
                  </div>
                ) : (
                  <>
                    <svg className="w-full h-full" viewBox="0 0 500 150">
                      {[0, 37.5, 75, 112.5, 150].map(yVal => (
                        <line key={yVal} x1="0" y1={yVal} x2="500" y2={yVal} stroke="var(--border-card)" strokeWidth="0.5" strokeDasharray="3,3" />
                      ))}

                      {/* Line connecting Tonnage volumes */}
                      {volumeLinePath && (
                        <path d={volumeLinePath} fill="none" stroke="#a3cca9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      )}

                      {/* Markers */}
                      {volumePoints.map((pt, idx) => (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r="4.5"
                          fill="#a3cca9"
                          stroke="#ffffff"
                          strokeWidth="1.2"
                        />
                      ))}
                    </svg>

                    <div className="absolute bottom-1 left-4 right-4 flex justify-between text-[7px] font-bold text-stone-400 font-mono">
                      <span>HARI 0</span>
                      <span>HARI {duration}</span>
                    </div>

                    <div className="absolute left-1 top-2 bottom-6 flex flex-col justify-between text-[7px] font-bold text-stone-400 font-mono text-left">
                      <span>{Math.round(maxVol)} kg</span>
                      <span>0 kg</span>
                    </div>
                  </>
                )}
              </div>
              
              <div className="flex gap-4 text-[9px] font-bold justify-center font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#a3cca9] inline-block" />
                  <span className="text-[#a3cca9] uppercase">TOTAL VOLUMEN ANGKATAN (kg)</span>
                </div>
              </div>
            </div>

            {/* Evaluation Tip Box */}
            <div className="p-5 border border-stone-250/70 bg-gradient-to-tr from-stone-50 to-stone-100/50 rounded-2xl dark:from-stone-900 dark:to-stone-950 dark:border-stone-800">
              <span className="text-[8px] uppercase tracking-wider font-bold text-stone-450 block">MILESTONE EVALUASI FASE</span>
              <div className="flex items-start gap-3 mt-3">
                <Award className="w-5 h-5 text-stone-650 mt-0.5 shrink-0 dark:text-stone-450" />
                <p className="text-[11px] leading-relaxed text-stone-700 dark:text-stone-350">
                  {getEvaluationTip()}
                </p>
              </div>
            </div>
          </div>

          {/* Form & Log Column */}
          <div className="lg:col-span-5 space-y-6 w-full min-w-0 overflow-hidden">
            {/* Input Log Berat Badan */}
            <form onSubmit={handleAddWeightLog} className="p-5 border border-stone-200 bg-stone-50/40 rounded-2xl dark:bg-stone-900/30 dark:border-stone-800 space-y-4">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Catat Log Berat Badan Baru</span>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] font-bold text-stone-400 uppercase">Hari ke-</label>
                  <input
                    type="number"
                    min="1"
                    max={duration}
                    required
                    value={newWeightDay}
                    onChange={(e) => setNewWeightDay(e.target.value)}
                    placeholder="Contoh: 14"
                    className="p-2 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] font-bold text-stone-400 uppercase">Berat (kg)</label>
                  <input
                    type="number"
                    step="0.05"
                    required
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    placeholder="Contoh: 61.8"
                    className="p-2 text-xs bg-white border border-stone-200 rounded-lg text-stone-800 focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 font-mono text-stone-850"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 text-xs font-bold uppercase minimal-btn-accent">
                Simpan Log Berat Badan
              </button>
            </form>

            {/* List logs registry */}
            <div className="space-y-3">
              <span className="text-[9px] uppercase tracking-wider font-bold text-stone-450 block">Riwayat Catatan</span>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {weightLogs.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">Belum ada riwayat berat badan.</p>
                ) : (
                  weightLogs.map((log) => (
                    <div key={log.day} className="flex justify-between items-center bg-stone-50/50 p-2.5 rounded-xl border border-stone-200 dark:bg-stone-900/20 dark:border-stone-800 text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-stone-450" />
                        <span className="font-sans font-medium text-stone-750 dark:text-stone-250">Hari ke-{log.day}</span>
                        <span className="text-[9px] text-stone-400">({log.date})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-stone-850 dark:text-stone-150">{log.weight} kg</span>
                        <button onClick={() => handleDeleteWeightLog(log.day)} className="text-stone-400 hover:text-rose-600 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
