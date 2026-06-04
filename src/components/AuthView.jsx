import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Mail, Lock, Loader2, ShieldAlert, CheckCircle2, LogOut, Cloud } from 'lucide-react';

export default function AuthView({ user, onAuthSuccess, onMigrateData, localDataExists }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [shouldMigrate, setShouldMigrate] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      if (isLogin) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (authError) throw authError;
        setSuccessMsg('Berhasil masuk! Menyinkronkan data...');
        if (onAuthSuccess) onAuthSuccess(data.user);
        if (shouldMigrate && localDataExists && onMigrateData) {
          await onMigrateData(data.user.id);
        }
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password
        });
        if (authError) throw authError;
        setSuccessMsg('Akun berhasil dibuat! Silakan periksa email Anda untuk konfirmasi (jika diperlukan) atau masuk.');
        if (data.user) {
          if (onAuthSuccess) onAuthSuccess(data.user);
          if (shouldMigrate && localDataExists && onMigrateData) {
            await onMigrateData(data.user.id);
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await supabase.auth.signOut();
      if (onAuthSuccess) onAuthSuccess(null);
      setSuccessMsg('Berhasil keluar akun.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user) {
    return (
      <div className="p-6 text-center space-y-4 font-sans">
        <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-900 flex items-center justify-center mx-auto">
          <Cloud className="w-6 h-6 text-stone-500" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-stone-850 dark:text-stone-150">Terhubung ke Cloud</h3>
          <p className="text-[11px] text-stone-450 mt-1 font-mono">{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          disabled={loading}
          className="w-full py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-900 dark:hover:bg-stone-850 text-stone-750 dark:text-stone-300 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all border border-stone-200/40"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              <LogOut className="w-3.5 h-3.5" /> Keluar Akun
            </>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 font-sans space-y-5">
      <div className="flex border-b border-stone-200/50 dark:border-stone-850">
        <button
          onClick={() => { setIsLogin(true); setError(null); }}
          className={`flex-1 pb-3 text-xs font-bold transition-all ${
            isLogin 
              ? 'border-b-2 border-stone-800 text-stone-850 dark:border-stone-200 dark:text-stone-100' 
              : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          Masuk Akun
        </button>
        <button
          onClick={() => { setIsLogin(false); setError(null); }}
          className={`flex-1 pb-3 text-xs font-bold transition-all ${
            !isLogin 
              ? 'border-b-2 border-stone-800 text-stone-850 dark:border-stone-200 dark:text-stone-100' 
              : 'text-stone-400 hover:text-stone-600'
          }`}
        >
          Daftar Baru
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/60 rounded-xl text-[10px] text-rose-700 dark:text-rose-400 flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-rose-550" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-250 dark:bg-emerald-950/20 dark:border-emerald-900/60 rounded-xl text-[10px] text-emerald-800 dark:text-emerald-400 flex items-start gap-2 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-650" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="space-y-3.5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3 h-3" /> Alamat Email
            </label>
            <input
              type="email"
              required
              placeholder="contoh@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-800 transition-all focus:border-stone-400"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] font-bold text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lock className="w-3 h-3" /> Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="p-2.5 text-xs bg-stone-50 border border-stone-200 rounded-xl focus:outline-none dark:bg-stone-900 dark:border-stone-800 dark:text-stone-100 text-stone-800 transition-all focus:border-stone-400"
            />
          </div>
        </div>

        {localDataExists && (
          <label className="flex items-center gap-2 p-2.5 bg-stone-50 border border-stone-200 dark:bg-stone-900/40 dark:border-stone-850 rounded-xl cursor-pointer select-none text-[10px] text-stone-500">
            <input
              type="checkbox"
              checked={shouldMigrate}
              onChange={(e) => setShouldMigrate(e.target.checked)}
              className="rounded text-stone-800 focus:ring-0 border-stone-300 dark:bg-stone-900 dark:border-stone-800"
            />
            <span>Sinkronkan kemajuan lokal saat ini ke akun cloud</span>
          </label>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-stone-850 text-white dark:bg-stone-200 dark:text-stone-900 hover:bg-stone-750 dark:hover:bg-stone-100 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all uppercase tracking-wider"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            isLogin ? 'Masuk' : 'Daftar'
          )}
        </button>
      </form>
    </div>
  );
}
