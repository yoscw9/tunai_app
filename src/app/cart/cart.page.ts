import { Component, OnInit } from '@angular/core';
import {
  IonicModule,
  ToastController,
  NavController,
  ViewWillEnter,
} from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DexieService, MyItem } from '../dexie-service';

// Interface yang sesuai dengan payload item yang dikirim ke API
export interface OrderItemPayload {
  id: number | string | undefined;
  name: string;
  price: number;
  qty: number;
}

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule],
})
export class CartPage implements OnInit, ViewWillEnter {
  // Ganti dengan IP atau domain server Anda
  private readonly API_URL = 'http://localhost/tunai-api/order.php';

  customerName: string = '';
  paymentMethod: string = '';
  items: MyItem[] = [];
  total: number = 0;
  isLoading: boolean = false;

  constructor(
    private dex: DexieService,
    private http: HttpClient,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    // Tidak perlu memanggil loadItems() di sini.
  }

  // ✅ Metode ini tetap sama, hanya nama interfacenya yang berubah
  async ionViewWillEnter() {
    await this.loadItems();
  }

  // ... (Sisa metode lainnya tetap sama)
  async presentToast(
    message: string,
    color: 'success' | 'danger' | 'warning' = 'success'
  ) {
    const toast = await this.toastCtrl.create({
      message: message,
      duration: 3000,
      color: color,
      position: 'top',
    });
    await toast.present();
  }

  async loadItems() {
    this.items = await this.dex.getAllItems();
    this.total = this.items.reduce((sum, it) => sum + it.price * it.qty, 0);
  }

  async increase(item: MyItem) {
    await this.dex.increaseNum(item.id!);
    await this.loadItems();
  }

  async decrease(item: MyItem) {
    await this.dex.decreaseNum(item.id!);
    await this.loadItems();
  }

  async removeItem(itemId: string) {
    await this.dex.myStore.delete(itemId);
    await this.loadItems();
    await this.presentToast('Item berhasil dihapus dari keranjang.', 'warning');
  }

  async checkout() {
    if (this.isLoading) return;

    // --- Validasi Data ---
    if (!this.customerName || this.customerName.trim() === '') {
      await this.presentToast('Nama pemesan harus diisi!', 'warning');
      return;
    }

    if (!this.paymentMethod || this.paymentMethod.trim() === '') {
      await this.presentToast('Metode pembayaran harus dipilih!', 'warning');
      return;
    }

    if (this.items.length === 0) {
      await this.presentToast(
        'Keranjang kosong! Silakan tambah item.',
        'warning'
      );
      return;
    }
    // --- Akhir Validasi ---

    this.isLoading = true;

    // 1. TENTUKAN PAYMENT STATUS
    let paymentStatus: 'Dibayar' | 'Belum Dibayar';
    if (this.paymentMethod === 'Tunai') {
      paymentStatus = 'Belum Dibayar';
    } else {
      paymentStatus = 'Dibayar';
    }

    // Mapping items dari MyItem[] ke format payload yang diharapkan API
    const itemsPayload: OrderItemPayload[] = this.items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      qty: item.qty,
    }));

    // 2. KUMPULKAN DATA PESANAN, termasuk payment_status
    const orderData = {
      cust_name: this.customerName,
      total_amount: this.total,
      payment_method: this.paymentMethod,
      payment_status: paymentStatus,
      items: itemsPayload,
    };

    console.log('Data yang dikirim:', orderData);

    this.http.post(this.API_URL, orderData).subscribe({
      next: async (res: any) => {
        this.isLoading = false;
        if (res.success) {
          await this.dex.myStore.clear();
          this.items = [];
          this.total = 0;
          this.customerName = '';
          this.paymentMethod = '';

          await this.presentToast(
            'Pesanan berhasil dibuat! Kode: ' + res.order_code,
            'success'
          );

          this.navCtrl.navigateRoot('/home');
        } else {
          await this.presentToast(
            'Gagal membuat pesanan: ' +
              (res.message || 'Error tidak diketahui'),
            'danger'
          );
        }
      },
      error: async (err) => {
        this.isLoading = false;
        console.error('HTTP Error:', err);
        await this.presentToast(
          'Tidak bisa konek ke server API. Cek koneksi atau IP Anda.',
          'danger'
        );
      },
    });
  }
}
