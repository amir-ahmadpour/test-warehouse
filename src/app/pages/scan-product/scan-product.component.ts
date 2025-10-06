import { Component, OnInit, OnDestroy, ViewChild, ElementRef, signal } from '@angular/core';
import { ScannerService } from '../../core/services/scanner.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-scan-product',
    templateUrl: './scan-product.component.html',
    styleUrls: ['./scan-product.component.css'],
    standalone: true,
    imports: [CommonModule, FormsModule]
})
export class ScanProductComponent implements OnInit, OnDestroy {
    @ViewChild('video', { static: false }) videoRef!: ElementRef<HTMLVideoElement>;
    lastCode = signal('');
    scanning = signal(false);

    scanMode: 'scanner' | 'camera' = 'scanner';

    constructor(private scanner: ScannerService) { }

    ngOnInit() {
        this.scanner.onCodeScanned.subscribe(code => {
            this.lastCode.set(code);
            this.playBeep();
        });

        this.scanner.onError.subscribe(error => {
            let message = '';
            switch (error) {
                case 'CAMERA_NOT_SUPPORTED':
                    message = 'دوربین پشتیبانی نمی‌شود';
                    break;
                case 'CAMERA_ACCESS_DENIED':
                    message = 'دسترسی به دوربین داده نشده یا رد شده است';
                    break;
                case 'BARCODE_DETECTION_FAILED':
                    message = 'اسکن بارکد موفق نبود';
                    break;
                case 'SCANNER_INACTIVE':
                    message = 'اسکنر فعال نیست';
                    break;
                default:
                    message = error as string;
            }
            alert(message); // یا از Toast / Snackbar استفاده کنید
        });
    }

    ngOnDestroy() {
        this.stopScan();
    }

    async startScan() {
        this.scanning.set(true);
        if (this.scanMode === 'camera') {
            await this.scanner.startScan(this.videoRef.nativeElement);
        } else {
            this.scanner.startScan();
        }
    }

    stopScan() {
        this.scanning.set(false);
        this.scanner.stopScan();
    }

    playBeep() {
        const audio = new Audio('assets/beep.mp3');
        audio.play().catch(() => { });
    }
}
