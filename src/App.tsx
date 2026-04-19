/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Package, 
  History, 
  LayoutDashboard, 
  Plus, 
  Trash2, 
  Search, 
  ArrowUpRight, 
  ArrowDownRight,
  Download,
  AlertCircle,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Barang, Log, DashboardItem } from './types';

export default function App() {
  // --- State ---
  const [activeTab, setActiveTab] = useState<'Master' | 'Log' | 'Dashboard'>('Dashboard');
  const [barangs, setBarangs] = useState<Barang[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  // Forms
  const [showAddBarang, setShowAddBarang] = useState(false);
  const [showAddLog, setShowAddLog] = useState(false);

  // --- Persistence ---
  useEffect(() => {
    const savedBarangs = localStorage.getItem('toserba_barangs');
    const savedLogs = localStorage.getItem('toserba_logs');
    if (savedBarangs) setBarangs(JSON.parse(savedBarangs));
    if (savedLogs) setLogs(JSON.parse(savedLogs));
  }, []);

  useEffect(() => {
    localStorage.setItem('toserba_barangs', JSON.stringify(barangs));
  }, [barangs]);

  useEffect(() => {
    localStorage.setItem('toserba_logs', JSON.stringify(logs));
  }, [logs]);

  // --- Calculations ---
  const dashboardData = useMemo<DashboardItem[]>(() => {
    const summary: Record<string, number> = {};
    
    logs.forEach(log => {
      if (!summary[log.barcode]) summary[log.barcode] = 0;
      if (log.tipe === 'Masuk') {
        summary[log.barcode] += log.jumlah;
      } else {
        summary[log.barcode] -= log.jumlah;
      }
    });

    return barangs.map(b => ({
      barcode: b.id,
      nama: b.nama,
      kategori: b.kategori,
      stokAkhir: summary[b.id] || 0,
      satuan: b.satuan
    }));
  }, [barangs, logs]);

  const filteredData = dashboardData.filter(item => 
    item.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.barcode.includes(searchQuery)
  );

  // --- Handlers ---
  const addBarang = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = formData.get('barcode') as string;
    
    if (barangs.find(b => b.id === id)) {
      alert("Barcode sudah ada!");
      return;
    }

    const newBarang: Barang = {
      id,
      nama: formData.get('nama') as string,
      kategori: formData.get('kategori') as string,
      satuan: formData.get('satuan') as string,
      hargaBeli: Number(formData.get('harga')) || 0,
    };

    setBarangs([...barangs, newBarang]);
    setShowAddBarang(false);
  };

  const addLog = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const barcode = formData.get('barcode') as string;

    if (!barangs.find(b => b.id === barcode)) {
      alert("Barcode tidak ditemukan di Master Barang!");
      return;
    }

    const newLog: Log = {
      id: crypto.randomUUID(),
      tanggal: formData.get('tanggal') as string,
      barcode,
      tipe: formData.get('tipe') as 'Masuk' | 'Keluar',
      jumlah: Number(formData.get('jumlah')) || 0,
    };

    setLogs([newLog, ...logs]);
    setShowAddLog(false);
  };

  const deleteBarang = (id: string) => {
    if (confirm("Hapus barang ini? Logs terkait tidak akan dihapus otomatis.")) {
      setBarangs(barangs.filter(b => b.id !== id));
    }
  };

  const deleteLog = (id: string) => {
    if (confirm("Hapus catatan log ini?")) {
      setLogs(logs.filter(l => l.id !== id));
    }
  };

  const exportCSV = () => {
    let csv = "Barcode,Nama Barang,Kategori,Stok Akhir,Satuan\n";
    dashboardData.forEach(i => {
      csv += `${i.barcode},${i.nama},${i.kategori},${i.stokAkhir},${i.satuan}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'Inventaris_Toserba.csv');
    a.click();
  };

  // --- Render Sub-Components ---
  const MasterBarangTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Master Barang</h2>
        <button 
          onClick={() => setShowAddBarang(true)}
          className="bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-4 py-2 rounded-full flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Plus size={18} /> Tambah Barang
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-900 text-zinc-500 text-sm border-bottom border-zinc-200 dark:border-zinc-800">
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Barcode</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Nama</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Kategori</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Satuan</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Harga</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {barangs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-12 text-center text-zinc-500">Belum ada data barang.</td>
              </tr>
            ) : (
              barangs.map(b => (
                <tr key={b.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                  <td className="p-4 font-mono text-sm">{b.id}</td>
                  <td className="p-4 font-medium">{b.nama}</td>
                  <td className="p-4 text-sm text-zinc-600 dark:text-zinc-400">{b.kategori}</td>
                  <td className="p-4 text-sm font-mono">{b.satuan}</td>
                  <td className="p-4 font-mono">Rp{b.hargaBeli.toLocaleString()}</td>
                  <td className="p-4">
                    <button onClick={() => deleteBarang(b.id)} className="text-red-500 hover:text-red-700 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const LogStokTab = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Log Masuk/Keluar</h2>
        <button 
          onClick={() => setShowAddLog(true)}
          className="bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 px-4 py-2 rounded-full flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Plus size={18} /> Catat Log
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50 dark:bg-zinc-900 text-zinc-500 text-sm border-bottom border-zinc-200 dark:border-zinc-800">
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Tanggal</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Barcode</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Barang</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Tipe</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Jumlah</th>
              <th className="p-4 font-medium italic serif uppercase tracking-wider text-[10px]">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-12 text-center text-zinc-500">Belum ada riwayat log.</td>
              </tr>
            ) : (
              logs.map(l => {
                const b = barangs.find(item => item.id === l.barcode);
                return (
                  <tr key={l.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                    <td className="p-4 text-sm text-zinc-600 dark:text-zinc-400">{l.tanggal}</td>
                    <td className="p-4 font-mono text-sm">{l.barcode}</td>
                    <td className="p-4 font-medium">{b?.nama || <span className="text-red-400 italic">Terhapus</span>}</td>
                    <td className="p-4 text-sm">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        l.tipe === 'Masuk' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      }`}>
                        {l.tipe === 'Masuk' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                        {l.tipe}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold">{l.jumlah} {b?.satuan}</td>
                    <td className="p-4">
                      <button onClick={() => deleteLog(l.id)} className="text-zinc-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const DashboardTab = () => (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 italic serif">Dashboard Stok Aman</h2>
          <p className="text-zinc-500 text-sm">Ringkasan stok otomatis untuk {barangs.length} barang.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="Cari barang..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-zinc-200 dark:border-zinc-800 rounded-full bg-white dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 text-sm"
            />
          </div>
          <button 
            onClick={exportCSV}
            className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.length === 0 ? (
          <div className="col-span-full py-12 text-center border-2 border-dashed border-zinc-100 dark:border-zinc-900 rounded-2xl">
            <LayoutDashboard className="mx-auto text-zinc-200 mb-2" size={48} />
            <p className="text-zinc-500">Pencarian "{searchQuery}" tidak ditemukan atau data kosong.</p>
          </div>
        ) : (
          filteredData.map(item => (
            <motion.div 
              layout
              key={item.barcode}
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Package size={80} />
              </div>
              <div className="relative z-10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1 block">{item.kategori}</span>
                <h3 className="text-lg font-bold truncate pr-8">{item.nama}</h3>
                <p className="text-xs font-mono text-zinc-400 mb-4">{item.barcode}</p>
                
                <div className="flex items-end justify-between">
                  <div>
                    <span className={`text-4xl font-light tracking-tight ${item.stokAkhir < 10 ? 'text-red-500' : 'text-zinc-900 dark:text-zinc-100'}`}>
                      {item.stokAkhir}
                    </span>
                    <span className="text-sm font-medium text-zinc-400 ml-2">{item.satuan}</span>
                  </div>
                  {item.stokAkhir < 5 && (
                    <div className="flex items-center gap-1 text-red-500 text-[10px] font-bold uppercase animate-pulse">
                      <AlertCircle size={12} /> Stok Menipis
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFDFB] dark:bg-black text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Top Header */}
      <Header onShowInfo={() => setShowFormulaInfo(true)} />

      <main className="max-w-6xl mx-auto px-4 py-8 pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Master' && <MasterBarangTab />}
            {activeTab === 'Log' && <LogStokTab />}
            {activeTab === 'Dashboard' && <DashboardTab />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-t border-zinc-100 dark:border-zinc-800 px-4 py-3 z-40">
        <div className="max-w-lg mx-auto flex justify-between items-center">
          <NavButton 
            active={activeTab === 'Dashboard'} 
            onClick={() => setActiveTab('Dashboard')} 
            icon={<LayoutDashboard />} 
            label="Dashboard" 
          />
          <NavButton 
            active={activeTab === 'Master'} 
            onClick={() => setActiveTab('Master')} 
            icon={<Package />} 
            label="Barang" 
          />
          <NavButton 
            active={activeTab === 'Log'} 
            onClick={() => setActiveTab('Log')} 
            icon={<History />} 
            label="Log Stok" 
          />
        </div>
      </nav>

      {/* Overlays */}
      <AnimatePresence>
        {showAddBarang && (
          <Modal title="Tambah Master Barang" onClose={() => setShowAddBarang(false)}>
            <form onSubmit={addBarang} className="space-y-4">
              <Input label="Barcode" name="barcode" required placeholder="Contoh: 899123456" />
              <Input label="Nama Barang" name="nama" required placeholder="Indomie Goreng" />
              <Input label="Kategori" name="kategori" required placeholder="Makanan" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Satuan" name="satuan" required placeholder="Pcs/Dus" />
                <Input label="Harga Beli (Rp)" name="harga" type="number" required />
              </div>
              <button className="w-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 py-3 rounded-xl font-bold mt-4">Simpan Barang</button>
            </form>
          </Modal>
        )}

        {showAddLog && (
          <Modal title="Catat Perubahan Stok" onClose={() => setShowAddLog(false)}>
            <form onSubmit={addLog} className="space-y-4">
              <Input 
                label="Tanggal" 
                name="tanggal" 
                type="date" 
                defaultValue={new Date().toISOString().split('T')[0]} 
                required 
              />
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Pilih Barang (Barcode)</label>
                <select 
                  name="barcode" 
                  required
                  className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-zinc-900 outline-none"
                >
                  <option value="">-- Pilih Barang --</option>
                  {barangs.map(b => (
                    <option key={b.id} value={b.id}>{b.id} - {b.nama}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">Tipe Transaksi</label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-center gap-2 p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl cursor-pointer has-[:checked]:bg-green-50 has-[:checked]:border-green-500 transition-colors">
                    <input type="radio" name="tipe" value="Masuk" defaultChecked className="hidden" />
                    <span className="text-sm font-bold">STOK MASUK</span>
                  </label>
                  <label className="flex items-center justify-center gap-2 p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl cursor-pointer has-[:checked]:bg-orange-50 has-[:checked]:border-orange-500 transition-colors">
                    <input type="radio" name="tipe" value="Keluar" className="hidden" />
                    <span className="text-sm font-bold">STOK KELUAR</span>
                  </label>
                </div>
              </div>
              <Input label="Jumlah Terlibat" name="jumlah" type="number" required placeholder="0" />
              <button className="w-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 py-3 rounded-xl font-bold mt-4">Simpan Catatan</button>
            </form>
          </Modal>
        )}

        {showFormulaInfo && (
          <Modal title="Rumus Excel Toserba" onClose={() => setShowFormulaInfo(false)}>
            <div className="space-y-6 text-sm">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl space-y-2 border border-zinc-100 dark:border-zinc-800">
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100">1. Master_Barang</h4>
                <p className="text-zinc-500 italic">Gunakan Barcode sebagai kunci utama (ID).</p>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl space-y-2 border border-zinc-100 dark:border-zinc-800">
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100">2. Log_Stok (Lookup Nama)</h4>
                <p className="text-zinc-500">Untuk mengambil nama otomatis:</p>
                <code className="block p-2 bg-white dark:bg-black rounded border border-zinc-200 dark:border-zinc-800 text-[11px]">
                  =XLOOKUP(B2, Master_Barang!A:A, Master_Barang!B:B)
                </code>
              </div>

              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl space-y-2 border border-zinc-100 dark:border-zinc-800">
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100">3. Dashboard_Stok (Stok Akhir)</h4>
                <p className="text-zinc-500 font-mono text-xs">Rumus Stok = (Total Masuk) - (Total Keluar)</p>
                <code className="block p-2 bg-white dark:bg-black rounded border border-zinc-200 dark:border-zinc-800 text-[11px]">
                  =SUMIFS(Log_Stok!E:E, Log_Stok!B:B, A2, Log_Stok!D:D, "Masuk") - <br/>
                  SUMIFS(Log_Stok!E:E, Log_Stok!B:B, A2, Log_Stok!D:D, "Keluar")
                </code>
              </div>
              
              <div className="flex items-start gap-2 text-xs text-zinc-400 italic">
                <AlertCircle size={14} className="shrink-0" />
                <p>Aplikasi ini menghitung stok secara real-time dengan logika yang sama seperti rumus di atas.</p>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helpers ---

function Header({ onShowInfo }: { onShowInfo: () => void }) {
  return (
    <header className="border-b border-zinc-100 dark:border-zinc-900 bg-white/50 dark:bg-black/50 backdrop-blur-sm sticky top-0 z-30 px-4">
      <div className="max-w-6xl mx-auto h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center text-white dark:text-zinc-900 font-black">T</div>
          <h1 className="font-bold text-lg hidden sm:block">Toserba Kita <span className="font-light text-zinc-400">Inventory</span></h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onShowInfo}
            className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            title="Excel Formula Logic"
          >
            <Info size={20} />
          </button>
          <div className="text-[10px] sm:text-xs font-mono text-zinc-400">
            AUTO-SYNC ENABLED (LOCAL)
          </div>
        </div>
      </div>
    </header>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 flex-1 transition-all ${active ? 'text-zinc-900 dark:text-zinc-100 scale-105' : 'text-zinc-400 hover:text-zinc-600'}`}
    >
      <div className={`p-1.5 rounded-full transition-colors ${active ? 'bg-zinc-100 dark:bg-zinc-800' : ''}`}>
        {React.cloneElement(icon as React.ReactElement, { size: 20, strokeWidth: active ? 2.5 : 2 })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </button>
  );
}

function Input({ label, ...props }: any) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400">{label}</label>
      <input 
        className="w-full bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-zinc-900 outline-none transition-all"
        {...props}
      />
    </div>
  );
}

function Modal({ children, title, onClose }: { children: React.ReactNode, title: string, onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden p-6 pb-12 sm:pb-6"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold italic serif">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors font-mono">X</button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
