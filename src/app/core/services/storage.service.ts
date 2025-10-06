import Dexie from 'dexie';
import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';


@Injectable({ providedIn: 'root' })
export class StorageService extends Dexie {
    products!: Dexie.Table<Product, number>;


    constructor() {
        super('warehouseDB');
        this.version(1).stores({ products: '++id,barcode,name,quantity,lastUpdated' });
    }
}