import { Injectable, signal } from '@angular/core';
import { Product } from '../models/product.model';
import { StorageService } from './storage.service';


@Injectable({ providedIn: 'root' })
export class ProductService {
    private _products = signal<Product[]>([]);
    products = this._products.asReadonly();


    constructor(private storage: StorageService) {
        this.loadFromStorage();
    }


    private async loadFromStorage() {
        const all = await this.storage.products.toArray();
        this._products.set(all);
    }


    async addOrUpdate(product: Product) {
        // if exists by barcode -> update quantity & name
        const existing = this._products().find(p => p.barcode === product.barcode);
        if (existing) {
            existing.quantity = product.quantity;
            existing.name = product.name;
            existing.lastUpdated = new Date().toISOString();
            await this.storage.products.put(existing);
        } else {
            product.lastUpdated = new Date().toISOString();
            const id = await this.storage.products.add(product as Product);
            product.id = id;
        }
        // refresh signal
        const all = await this.storage.products.toArray();
        this._products.set(all);
    }


    findByBarcode(barcode: string) {
        return this._products().find(p => p.barcode === barcode);
    }


    async changeQuantity(barcode: string, delta: number) {
        const p = this._products().find(x => x.barcode === barcode);
        if (!p) throw new Error('Not found');
        p.quantity += delta;
        p.lastUpdated = new Date().toISOString();
        await this.storage.products.put(p);
        const all = await this.storage.products.toArray();
        this._products.set(all);
    }
}