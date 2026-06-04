import { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { ShoppingCart, ShoppingBag, Plus, Trash2 } from 'lucide-react';

export default function RewardShop() {
  const {
    theme,
    character,
    shopItems,
    customRewards,
    inventory,
    purchaseShopItem,
    addCustomReward,
    deleteCustomReward,
    useInventoryItem
  } = useGameState();

  const [activeTab, setActiveTab] = useState('system'); 
  const [showAddForm, setShowAddForm] = useState(false);
  const [rewardName, setRewardName] = useState('');
  const [rewardCost, setRewardCost] = useState('');
  const [rewardDesc, setRewardDesc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rewardName.trim() || !rewardCost) return;
    
    addCustomReward(rewardName, rewardCost, rewardDesc);
    setRewardName('');
    setRewardCost('');
    setRewardDesc('');
    setShowAddForm(false);
  };

  const handlePurchase = (itemId, cost, isCustom = false) => {
    purchaseShopItem(itemId, cost, isCustom);
  };

  const filteredSystemItems = shopItems;

  return (
    <div className={`p-8 md:p-10 space-y-6 transition-colors duration-500 ${
      theme === 'light' 
        ? 'bg-white border border-stone-200 shadow-sm rounded-2xl' 
        : 'bg-stone-900/40 border border-stone-800/60 rounded-2xl'
    }`}>
      
      {/* Tabs Menu Header */}
      <div className="flex flex-col gap-3 border-b border-stone-100 dark:border-stone-800/65 pb-4">
        <div className="flex gap-1 bg-stone-105 p-1 border border-stone-200/60 rounded-xl dark:bg-stone-950 dark:border-stone-850 w-full">
          {[
            { id: 'system', label: 'TOKO PERALATAN' },
            { id: 'custom', label: 'HADIAH NYATA' },
            { id: 'inventory', label: 'INVENTORI' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 text-center py-1.5 text-[9px] sm:text-[10px] font-bold tracking-wider rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-450 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'custom' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className={`w-full py-2 px-3 flex items-center justify-center gap-1.5 text-[10px] uppercase font-bold tracking-wider ${
              theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
            }`}
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Hadiah Baru
          </button>
        )}
      </div>

      {/* Add Custom Reward Form */}
      {showAddForm && activeTab === 'custom' && (
        <form onSubmit={handleSubmit} className="p-5 border border-stone-200 bg-stone-50/50 rounded-xl text-left space-y-3 dark:border-stone-850 dark:bg-stone-950/20 animate-fade-in">
          <span className="text-[10px] text-stone-450 uppercase tracking-wider font-bold block mb-1">
            Buat Hadiah Kustom Dunia Nyata
          </span>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={rewardName}
              onChange={(e) => setRewardName(e.target.value)}
              placeholder="Contoh: Istirahat Nonton YouTube 15 Menit"
              className="sm:col-span-2 p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
            />

            <input
              type="number"
              required
              min={1}
              value={rewardCost}
              onChange={(e) => setRewardCost(e.target.value)}
              placeholder="Harga Koin Emas (cth: 30)"
              className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
            />

            <input
              type="text"
              value={rewardDesc}
              onChange={(e) => setRewardDesc(e.target.value)}
              placeholder="Keterangan singkat"
              className="p-2.5 text-xs bg-white border border-stone-200 rounded-lg focus:border-stone-450 focus:outline-none text-stone-800 dark:bg-stone-900/60 dark:border-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className={`flex-1 py-2 text-xs font-bold uppercase ${
                theme === 'light' ? 'minimal-btn-accent' : 'minimal-btn-accent'
              }`}
            >
              📜 Simpan Hadiah
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-100 text-stone-550 text-xs font-semibold dark:border-stone-850 dark:hover:bg-stone-900 dark:text-stone-450"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* SYSTEM SHOP VIEW */}
      {activeTab === 'system' && (
        <div className="grid grid-cols-1 gap-4">
          {filteredSystemItems.map((item) => {
            const alreadyBoughtGear = (item.type !== 'consumable' && item.type !== 'pet_food') && inventory.includes(item.id);
            const isEquipped = Object.values(character.equipped).includes(item.id);
            
            return (
              <div 
                key={item.id} 
                className="border border-[var(--border-card)] bg-[var(--bg-input)] p-5 rounded-xl flex flex-col justify-between text-left space-y-4 hover:border-[var(--border-focus)] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-[13px] font-bold text-[var(--text-main)] leading-snug">
                      {item.name}
                    </h4>
                    {isEquipped && (
                      <span className="px-2 py-0.5 border border-[var(--border-card)] bg-[var(--bg-secondary)] text-[var(--text-main)] rounded-full text-[8px] font-bold uppercase">
                        Aktif
                      </span>
                    )}
                  </div>
                  <span className="inline-block text-[8.5px] text-[var(--text-muted)] opacity-80 uppercase tracking-wider font-bold font-mono">
                    Kategori: {item.type}
                  </span>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex justify-between items-center pt-3.5 border-t border-[var(--border-card)]">
                  <div className="flex items-center gap-1 font-bold text-[var(--text-main)] text-[11px] font-mono">
                    <span>🪙</span>
                    <span>{item.cost} Gold</span>
                  </div>

                  <button
                    disabled={alreadyBoughtGear}
                    onClick={() => handlePurchase(item.id, item.cost, false)}
                    className={`py-1.5 px-3.5 flex items-center gap-1 text-[9px] uppercase font-bold tracking-wider rounded-xl transition-all border ${
                      alreadyBoughtGear 
                        ? 'opacity-35 cursor-not-allowed text-[var(--text-muted)] border-[var(--border-card)]' 
                        : 'border-[var(--border-card)] hover:bg-[var(--bg-secondary)] text-[var(--text-main)]'
                    }`}
                  >
                    <ShoppingCart className="w-3 h-3 text-stone-400" />
                    {alreadyBoughtGear ? 'Milik Anda' : 'Beli'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CUSTOM REWARDS VIEW */}
      {activeTab === 'custom' && (
        <div className="grid grid-cols-1 gap-4">
          {customRewards.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-stone-200 bg-stone-50/20 rounded-2xl dark:border-stone-800 dark:bg-stone-950/10">
              <ShoppingBag className="w-8 h-8 mx-auto text-stone-300 mb-2.5 dark:text-stone-700" />
              <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                Belum ada daftar hadiah kustom.
              </p>
            </div>
          ) : (
            customRewards.map((rew) => (
              <div 
                key={rew.id} 
                className="border border-[var(--border-card)] bg-[var(--bg-input)] p-5 rounded-xl flex flex-col justify-between text-left space-y-4 hover:border-[var(--border-focus)] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-[13px] font-bold text-[var(--text-main)] leading-snug">
                      {rew.name}
                    </h4>
                    <button
                      onClick={() => deleteCustomReward(rew.id)}
                      className="hover:text-rose-600 text-stone-400 transition-colors"
                      title="Hapus Hadiah"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {rew.description && (
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      {rew.description}
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center pt-3.5 border-t border-[var(--border-card)]">
                  <div className="flex items-center gap-1 font-bold text-[var(--text-main)] text-[11px] font-mono">
                    <span>🪙</span>
                    <span>{rew.cost} Gold</span>
                  </div>

                  <button
                    disabled={character.gold < rew.cost}
                    onClick={() => handlePurchase(rew.id, rew.cost, true)}
                    className={`py-1.5 px-3.5 text-[9px] uppercase font-bold tracking-wider rounded-xl ${
                      character.gold < rew.cost 
                        ? 'opacity-35 cursor-not-allowed text-[var(--text-muted)] border border-[var(--border-card)] bg-transparent' 
                        : 'minimal-btn-accent'
                    }`}
                  >
                    Klaim Hadiah
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* INVENTORY TAB VIEW */}
      {activeTab === 'inventory' && (
        <div className="space-y-4 text-left">
          {inventory.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-stone-200 bg-stone-50/20 rounded-2xl dark:border-stone-800 dark:bg-stone-950/10">
              <ShoppingBag className="w-8 h-8 mx-auto text-stone-300 mb-2.5 dark:text-stone-700" />
              <p className="text-xs text-stone-500 font-bold uppercase tracking-wider">
                Inventori Anda kosong.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {inventory.map((itemId, idx) => {
                const item = shopItems.find(i => i.id === itemId) || customRewards.find(r => r.id === itemId);
                if (!item) return null;
                
                const isEquipped = Object.values(character.equipped).includes(itemId);
                const isUsable = item.type === 'consumable' || item.type === 'pet_food' || item.type === 'custom';
                
                return (
                  <div 
                    key={itemId + '_' + idx} 
                    className={`border p-4 rounded-xl flex flex-col justify-between items-start space-y-3 relative overflow-hidden ${
                      isEquipped 
                        ? 'border-[var(--border-focus)] bg-[var(--bg-input)]'
                        : 'border-[var(--border-card)] bg-transparent'
                    }`}
                  >
                    <div className="w-full text-left">
                      <h5 className="font-bold text-xs truncate text-[var(--text-main)] leading-snug" title={item.name}>
                        {item.name}
                      </h5>
                      <span className="text-[8px] text-[var(--text-muted)] opacity-85 uppercase block tracking-wider font-bold font-mono mt-0.5">
                        Kategori: {item.type === 'custom' ? 'Hadiah Nyata' : item.type === 'pet_food' ? 'Makanan Pet' : item.type === 'consumable' ? 'Ramuan' : item.type}
                      </span>
                    </div>

                    <div className="w-full flex flex-col gap-2 mt-2 pt-2 border-t border-[var(--border-card)]">
                      {isUsable ? (
                        <button
                          onClick={() => useInventoryItem(itemId, idx)}
                          className="w-full py-1 px-2.5 text-[9px] uppercase font-bold tracking-wider rounded-lg text-center minimal-btn-accent"
                        >
                          {item.type === 'custom' ? '🎁 Gunakan' : '🧪 Gunakan'}
                        </button>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] text-[var(--text-muted)] font-bold font-mono">
                            {item.statBoost ? Object.entries(item.statBoost).map(([k,v]) => `+${v} ${k.toUpperCase()}`).join(', ') : 'Asset'}
                          </span>
                          {isEquipped && (
                            <span className="text-[9px] text-[var(--text-main)] font-bold uppercase tracking-wider font-mono">
                              Aktif
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
