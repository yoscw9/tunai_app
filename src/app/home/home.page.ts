import { Component, OnInit } from '@angular/core';
import { DexieService } from '../dexie-service';
import { FoodService } from '../food-service';
import { ToastController } from '@ionic/angular';

interface Category {
  label: string;
  data: any[];
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  foods: any[] = [];
  drinks: any[] = [];
  snacks: any[] = [];
  toppings: any[] = [];
  peanut_brittles: any[] = [];

  categories: Category[] = []; // <- kasih tipe

  constructor(
    private foodService: FoodService,
    private dex: DexieService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.foodService.foodList().subscribe((data) => {
      this.foods = data;
      this.refreshCategories();
    });
    this.foodService.drinkList().subscribe((data) => {
      this.drinks = data;
      this.refreshCategories();
    });
    this.foodService.snackList().subscribe((data) => {
      this.snacks = data;
      this.refreshCategories();
    });
    this.foodService.toppingList().subscribe((data) => {
      this.toppings = data;
      this.refreshCategories();
    });
    this.foodService.peanut_brittleList().subscribe((data) => {
      this.peanut_brittles = data;
      this.refreshCategories();
    });
  }

  refreshCategories() {
    this.categories = [
      { label: 'Makanan', data: this.foods },
      { label: 'Minuman', data: this.drinks },
      { label: 'Snack', data: this.snacks },
      { label: 'Topping', data: this.toppings },
      { label: 'Rempeyek Renyah', data: this.peanut_brittles },
    ];
  }

  async addtocart(id: string, name: string, price: number, qty: number) {
    this.dex
      .addItem(id, name, price, qty)
      .then(async () => {
        const toast = await this.toastCtrl.create({
          message: `${name} berhasil ditambahkan ke pesanan Anda.`,
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        await toast.present();
      })
      .catch(async (ex) => {
        const toast = await this.toastCtrl.create({
          message: 'Error menambahkan item: ' + ex,
          duration: 2000,
          color: 'danger',
          position: 'top',
        });
        await toast.present();
      });
  }
}