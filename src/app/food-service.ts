import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FoodService {
  link = 'http://localhost/tunai-api/';

  constructor(private http: HttpClient) {}

  foodList(): Observable<any> {
    return this.http.get(this.link + 'food.php');
  }
  drinkList(): Observable<any> {
    return this.http.get(this.link + 'drink.php');
  }
  snackList(): Observable<any> {
    return this.http.get(this.link + 'snack.php');
  }
  toppingList(): Observable<any> {
    return this.http.get(this.link + 'topping.php');
  }
  peanut_brittleList(): Observable<any> {
    return this.http.get(this.link + 'peanut_brittle.php');
  }
}
