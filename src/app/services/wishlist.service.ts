import { computed, inject, Injectable, resource } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { WishlistItem } from '../models/wishlist.model';

const BASE = 'http://127.0.0.1:8000';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly http = inject(HttpClient);

  readonly wishlistResource = resource({
    loader: () =>
      firstValueFrom(this.http.get<WishlistItem[]>(`${BASE}/wishlist`)),
  });

  readonly items = computed(() => this.wishlistResource.value() ?? []);
  readonly loading = this.wishlistResource.isLoading;

  refetch(): void {
    this.wishlistResource.reload();
  }

  getItem(id: number): Promise<WishlistItem> {
    return firstValueFrom(this.http.get<WishlistItem>(`${BASE}/wishlist/${id}`));
  }

  createItem(name: string, category: string): Promise<WishlistItem> {
    const params = new HttpParams().set('name', name).set('category', category);
    return firstValueFrom(
      this.http.post<WishlistItem>(`${BASE}/wishlist`, null, { params }),
    ).then((item) => {
      this.refetch();
      return item;
    });
  }

  updateItem(id: number, name?: string, category?: string): Promise<WishlistItem> {
    let params = new HttpParams();
    if (name != null) params = params.set('name', name);
    if (category != null) params = params.set('category', category);
    return firstValueFrom(
      this.http.put<WishlistItem>(`${BASE}/wishlist/${id}`, null, { params }),
    ).then((item) => {
      this.refetch();
      return item;
    });
  }

  deleteItem(id: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${BASE}/wishlist/${id}`),
    ).then(() => this.refetch());
  }
}
