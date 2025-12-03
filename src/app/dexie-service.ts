import { Injectable } from '@angular/core';
import Dexie from 'dexie';

export interface MyItem {
  id: string; // ID sekarang pakai string (contoh: f-1, d-1)
  name: string;
  price: number;
  qty: number;
}

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  myStore: Dexie.Table<MyItem, string>;

  constructor() {
    super('MyDatabase');
    this.version(1).stores({
      myStore: 'id, name',
    });
    this.myStore = this.table('myStore');
  }

  async addItem(id: string, name: string, price: number, qty: number): Promise<void> {
    const existingItem = await this.myStore.get(id);

    if (existingItem) {
      await this.increaseNum(id);
    } else {
      await this.myStore.add({ id, name, price, qty });
    }
  }

  /*async addItem(item: any, name: string, price: number, qty: number): Promise<void> {
    const existingItem = await this.myStore.get(item.id);
    if (existingItem) {
      await this.increaseNum(item.id);
    } else {
      await this.myStore.add({
        id: item.id,
        name: item.nama_menu || item.name,
        price: item.harga || item.price,
        qty: 1,
      });
    }
  }*/

  async removeItem(itemId: string): Promise<void> {
    await this.myStore.delete(itemId);
  }

  async getAllItems(): Promise<MyItem[]> {
    return this.myStore.toArray();
  }

  async increaseNum(itemId: string): Promise<void> {
    const item = await this.myStore.get(itemId);
    if (item) {
      item.qty += 1;
      await this.myStore.update(itemId, { qty: item.qty });
    }
  }

  async decreaseNum(itemId: string): Promise<void> {
    const item = await this.myStore.get(itemId);
    if (item) {
      item.qty -= 1;
      if (item.qty === 0) {
        await this.myStore.delete(itemId);
      } else {
        await this.myStore.update(itemId, { qty: item.qty });
      }
    }
  }
}
