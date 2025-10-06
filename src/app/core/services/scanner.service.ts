import { Injectable, NgZone } from '@angular/core';
import { Subject } from 'rxjs';

export type ScannerError =
    | 'CAMERA_NOT_SUPPORTED'
    | 'CAMERA_ACCESS_DENIED'
    | 'BARCODE_DETECTION_FAILED'
    | 'SCANNER_INACTIVE'
    | string;

@Injectable({ providedIn: 'root' })
export class ScannerService {
    private codeScannedSource = new Subject<string>();
    onCodeScanned = this.codeScannedSource.asObservable();

    private errorSource = new Subject<ScannerError>();
    onError = this.errorSource.asObservable();

    private active = false;
    private keyBuffer = '';
    private bufferTimer?: any;

    private stream: MediaStream | null = null;
    private scanningVideoElement?: HTMLVideoElement;
    private useCamera = false;

    constructor(private zone: NgZone) { }

    async startScan(videoElement?: HTMLVideoElement) {
        this.active = true;

        if (videoElement) {
            this.useCamera = true;
            this.scanningVideoElement = videoElement;
            // alert(navigator.mediaDevices)
            if (!('mediaDevices' in navigator)) {
                this.emitError('CAMERA_NOT_SUPPORTED');
                return;
            }

            try {
                await this.startCamera(videoElement);
            } catch (err) {
                console.error(err);
                this.emitError('CAMERA_ACCESS_DENIED');
            }
        } else {
            this.useCamera = false;
            this.listenToKeyboard();
        }
    }

    stopScan() {
        this.active = false;
        if (this.useCamera) {
            this.stopCamera();
        } else {
            window.removeEventListener('keypress', this.handleKeyPress);
        }
    }

    private emitError(error: ScannerError) {
        this.zone.run(() => this.errorSource.next(error));
    }

    // ------------------- Keyboard -------------------
    private listenToKeyboard() {
        this.handleKeyPress = this.handleKeyPress.bind(this);
        window.addEventListener('keypress', this.handleKeyPress);
    }

    private handleKeyPress(event: KeyboardEvent) {
        if (!this.active) {
            this.emitError('SCANNER_INACTIVE');
            return;
        }

        if (this.bufferTimer) clearTimeout(this.bufferTimer);

        if (event.key === 'Enter') {
            const code = this.keyBuffer.trim();
            this.keyBuffer = '';
            if (code) this.zone.run(() => this.codeScannedSource.next(code));
        } else {
            this.keyBuffer += event.key;
            this.bufferTimer = setTimeout(() => (this.keyBuffer = ''), 300);
        }
    }

    // ------------------- Camera -------------------
    private async startCamera(video: HTMLVideoElement) {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            video.srcObject = this.stream;
            await video.play();
            this.scanVideoFrame(video);
        } catch (err) {
            console.error('Camera access error:', err);
            this.emitError('CAMERA_ACCESS_DENIED');
        }
    }

    private stopCamera() {
        if (this.stream) this.stream.getTracks().forEach(t => t.stop());
        if (this.scanningVideoElement) this.scanningVideoElement.srcObject = null;
    }

    private async scanVideoFrame(video: HTMLVideoElement) {
        if (!this.active || !video.videoWidth) return;

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d')!;

        const barcodeDetector = ('BarcodeDetector' in window)
            ? new (window as any).BarcodeDetector({ formats: ['code_128', 'ean_13', 'qr_code'] })
            : null;

        if (!barcodeDetector) {
            this.emitError('BARCODE_DETECTION_FAILED');
            return;
        }

        const scanLoop = async () => {
            if (!this.active) return;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            try {
                const barcodes = await barcodeDetector.detect(canvas);
                if (barcodes.length > 0) {
                    const code = barcodes[0].rawValue;
                    this.zone.run(() => this.codeScannedSource.next(code));
                }
            } catch (err) {
                console.error('Barcode detection error:', err);
                this.emitError('BARCODE_DETECTION_FAILED');
            }

            if (this.active) requestAnimationFrame(scanLoop);
        };

        scanLoop();
    }
}
