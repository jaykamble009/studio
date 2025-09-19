'use client';

import { useEffect, useState } from 'react';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { validateQrAction } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';
import { CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import type { User } from '@/lib/definitions';

type ScanResult = {
  status: 'success' | 'duplicate' | 'invalid' | 'idle' | 'scanning';
  message: string;
  user?: User;
};

export function QrScanner() {
  const [result, setResult] = useState<ScanResult>({ status: 'idle', message: '' });
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const html5QrCode = new Html5Qrcode('qr-reader');
    let qrboxFunction = function(viewfinderWidth: number, viewfinderHeight: number) {
        let minEdgePercentage = 0.7; // 70%
        let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
        let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
        return {
            width: qrboxSize,
            height: qrboxSize
        };
    }


    const startScanner = () => {
      setIsScanning(true);
      setResult({ status: 'scanning', message: 'Initializing scanner...' });
      
      Html5Qrcode.getCameras().then(cameras => {
        if (cameras && cameras.length) {
            html5QrCode.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: qrboxFunction,
                    aspectRatio: 1.0,
                },
                async (decodedText) => {
                    if (isScanning) {
                        setIsScanning(false);
                        html5QrCode.pause();
                        const validationResult = await validateQrAction(decodedText);
                        setResult(validationResult);
                    }
                },
                (errorMessage) => {
                    // handle errors
                })
                .then(() => setResult({ status: 'scanning', message: 'Point camera at a QR code' }))
                .catch(err => setResult({ status: 'invalid', message: 'Failed to start scanner.' }));
        }
      }).catch(err => {
        setResult({ status: 'invalid', message: 'Cannot access camera. Please grant permission.' })
      });
    };

    startScanner();

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(err => console.error("Failed to stop scanner", err));
      }
    };
  }, [isScanning]);

  const handleCloseDialog = () => {
    setResult({ status: 'idle', message: '' });
    setIsScanning(true);
  };
  
  const ResultIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'duplicate':
        return <AlertTriangle className="w-16 h-16 text-yellow-500" />;
      case 'invalid':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Loader2 className="w-16 h-16 animate-spin text-primary" />;
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>QR Code Scanner</CardTitle>
        <CardDescription>
            {result.status === 'scanning' ? result.message : 'Scan result below.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center">
        <div id="qr-reader" className="w-full aspect-square max-w-[400px] border rounded-lg overflow-hidden" />
        
        <AlertDialog open={result.status !== 'idle' && result.status !== 'scanning'} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader className="flex flex-col items-center text-center">
              <ResultIcon />
              <AlertDialogTitle className="text-2xl mt-4">{result.status.charAt(0).toUpperCase() + result.status.slice(1)}</AlertDialogTitle>
              <AlertDialogDescription>{result.message}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction onClick={handleCloseDialog} className="w-full">Continue Scanning</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </CardContent>
    </Card>
  );
}
