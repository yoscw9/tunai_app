import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  // Add other product properties as needed
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  
}
