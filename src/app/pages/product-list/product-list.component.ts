import { Component, signal } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { CommonModule } from '@angular/common';
import { Product } from '../../core/models/product.model';


@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.css']
})
export class ProductListComponent {
    products = signal<Product[]>([]);
    loading = signal(true);


    constructor(private productService: ProductService) { }


    ngOnInit() {
        this.products.set(this.productService.products());
        setTimeout(() => this.loading.set(false), 500);
    }
}