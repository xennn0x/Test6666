export interface Barang {
  id: string; // Barcode
  nama: string;
  kategori: string;
  satuan: string;
  hargaBeli: number;
}

export interface Log {
  id: string;
  tanggal: string;
  barcode: string;
  tipe: 'Masuk' | 'Keluar';
  jumlah: number;
}

export interface DashboardItem {
  barcode: string;
  nama: string;
  kategori: string;
  stokAkhir: number;
  satuan: string;
}
