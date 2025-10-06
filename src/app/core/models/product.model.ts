export interface Product {
    id?: number; // IndexedDB key
    name: string;
    barcode: string;
    price: number | string;
    quantity: number;
    location?: string;
    lastUpdated?: string; // ISO date
}