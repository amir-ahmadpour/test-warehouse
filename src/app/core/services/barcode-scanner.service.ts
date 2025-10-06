// import { Injectable, NgZone } from '@angular/core';
// import { BehaviorSubject, fromEvent, Subject } from 'rxjs';

// @Injectable({
//     providedIn: 'root'
// })
// export class BarcodeScannerService {
//     private stream: MediaStream | null = null;
//     private scanning = false;
//     private codeSubject = new Subject<string>();
//     onCodeScanned = this.codeSubject.asObservable();

//     constructor(private zone: NgZone) { }

//     async startScan(videoElement?: HTMLVideoElement) {
//         if (this.scanning) return;
//         this.scanning = true;

//         try {
//             // درخواست دسترسی به دوربین
//             this.stream = await navigator.mediaDevices.getUserMedia({
//                 video: {
//                     facingMode: { ideal: 'environment' }, // دوربین پشت
//                     width: { ideal: 1280 },
//                     height: { ideal: 720 }
//                 }
//             });

//             if (videoElement) {
//                 videoElement.srcObject = this.stream;
//                 await videoElement.play();
//             }

//             // شروع پردازش فریم‌ها برای تشخیص بارکد
//             this.processFrames(videoElement!);
//         } catch (err) {
//             console.error('خطا در دسترسی به دوربین:', err);
//             this.stopScan();
//         }
//     }

//     stopScan() {
//         this.scanning = false;
//         if (this.stream) {
//             this.stream.getTracks().forEach(t => t.stop());
//             this.stream = null;
//         }
//     }

//     private async processFrames(video: HTMLVideoElement) {
//         const canvas = document.createElement('canvas');
//         const ctx = canvas.getContext('2d')!;
//         const barcodeDetector = ('BarcodeDetector' in window)
//             ? new (window as any).BarcodeDetector({ formats: ['code_128', 'ean_13', 'qr_code'] })
//             : null;

//         if (!barcodeDetector) {
//             console.warn('مرورگر از BarcodeDetector پشتیبانی نمی‌کند');
//             return;
//         }

//         const scanLoop = async () => {
//             if (!this.scanning || !video.videoWidth) return;

//             canvas.width = video.videoWidth;
//             canvas.height = video.videoHeight;
//             ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

//             try {
//                 const barcodes = await barcodeDetector.detect(canvas);
//                 if (barcodes.length > 0) {
//                     const code = barcodes[0].rawValue;
//                     this.zone.run(() => this.codeSubject.next(code));
//                 }
//             } catch (err) {
//                 console.error('خطا در تشخیص بارکد:', err);
//             }

//             if (this.scanning) {
//                 requestAnimationFrame(scanLoop);
//             }
//         };

//         scanLoop();
//     }
// }
