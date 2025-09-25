'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { validateQrAction } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { CheckCircle, XCircle, Loader2, AlertTriangle, MapPin } from 'lucide-react';
import type { User, AppEvent } from '@/lib/definitions';
import { Button } from '../ui/button';
import { Alert, AlertTitle } from '../ui/alert';
import { Separator } from '../ui/separator';

type ScanResult = {
  status: 'success' | 'invalid' | 'idle' | 'scanning' | 'error';
  message: string;
  user?: User;
  event?: AppEvent;
};

export function QrScanner() {
  const [result, setResult] = useState<ScanResult>({ status: 'idle', message: '' });
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const successAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);


  useEffect(() => {
    // Initialize audio on the client side
    if (typeof window !== 'undefined') {
      successAudioRef.current = new Audio('/audio/success.mp3');
      errorAudioRef.current = new Audio('/audio/error.mp3');
    }
  }, []);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (err) {
        console.error("Failed to stop scanner cleanly", err);
        // Even if it fails to stop, we should try to reset state
        scannerRef.current = null;
        setIsScanning(false);
      }
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (isScanning || !readerRef.current) return;

    try {
      await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setHasCameraPermission(true);
    } catch (error) {
      console.error('Camera permission denied:', error);
      setHasCameraPermission(false);
      setResult({ status: 'error', message: 'Camera access denied. Please enable camera permissions in your browser settings.' });
      return;
    }
    
    // Ensure the reader element is available and not already in use
    const readerElement = readerRef.current;
    if (!readerElement) return;

    // A new instance is created each time to avoid state issues from the library
    const html5QrCode = new Html5Qrcode(readerElement.id);
    scannerRef.current = html5QrCode;
    setIsScanning(true);
    setResult({ status: 'scanning', message: 'Point camera at a QR code' });

    let qrboxFunction = (viewfinderWidth: number, viewfinderHeight: number) => {
      let minEdgePercentage = 0.7; // 70%
      let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
      let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
      return { width: qrboxSize, height: qrboxSize };
    };

    try {
      await html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: qrboxFunction, aspectRatio: 1.0 },
        async (decodedText) => {
          if (scannerRef.current?.isScanning) {
            await stopScanner(); // Stop scanning before processing
            const validationResult = await validateQrAction(decodedText);
            setResult(validationResult);
            if (validationResult.status === 'success') {
              successAudioRef.current?.play().catch(e => console.error("Error playing success sound:", e));
            } else {
              errorAudioRef.current?.play().catch(e => console.error("Error playing error sound:", e));
            }
          }
        },
        (errorMessage) => { /* ignore errors */ }
      );
    } catch (err) {
      setResult({ status: 'error', message: 'Failed to start scanner. Please refresh the page and grant camera permissions.' });
      console.error("Scanner start error:", err);
      setIsScanning(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScanning, stopScanner]);


  useEffect(() => {
    if (hasCameraPermission === null && typeof window !== 'undefined') {
      startScanner();
    }
    return () => {
      stopScanner();
    };
  }, [startScanner, stopScanner, hasCameraPermission]);

  const handleCloseDialog = () => {
     setResult({ status: 'idle', message: '' });
     startScanner();
  };
  
  const ResultIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'invalid':
        if (result.message.includes("already checked in")) {
            return <AlertTriangle className="w-16 h-16 text-yellow-500" />;
        }
        return <XCircle className="w-16 h-16 text-red-500" />;
      case 'error':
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
            {isScanning ? 'Point camera at a QR code' : 'Scan result below.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center">
        <div id="qr-reader" ref={readerRef} className="w-full aspect-square max-w-[400px] border rounded-lg overflow-hidden" />
        
        {hasCameraPermission === false && (
           <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Camera Access Denied</AlertTitle>
              <AlertDialogDescription>
                Please enable camera permissions in your browser settings to use the scanner.
              </AlertDialogDescription>
            </Alert>
        )}

        <AlertDialog open={result.status === 'success' || result.status === 'invalid'} onOpenChange={(open) => !open && handleCloseDialog()}>
          <AlertDialogContent>
            <AlertDialogHeader className="flex flex-col items-center text-center">
              <ResultIcon />
              <AlertDialogTitle className="text-2xl mt-4">
                 {result.message.includes("already checked in") ? "Already Checked In" : result.status.charAt(0).toUpperCase() + result.status.slice(1)}
              </AlertDialogTitle>
              <AlertDialogDescription>{result.message}</AlertDialogDescription>
            </AlertDialogHeader>
            {result.user && result.event && (
              <Card className="w-full text-left">
                <CardHeader>
                    <CardTitle>{result.user.name}</CardTitle>
                    <CardDescription>Pass ID: {result.user.uniqueId}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div>
                        <p><strong>Phone:</strong> {result.user.phoneNumber || 'N/A'}</p>
                        <p><strong>Email:</strong> {result.user.email || 'N/A'}</p>
                        <p><strong>Class:</strong> {result.user.standard || 'N/A'}</p>
                    </div>
                    <Separator />
                     <div>
                        <h4 className="font-semibold mb-1">Event Details</h4>
                        <p><strong>Event:</strong> {result.event.name}</p>
                        {result.user.entryTime && <p><strong>Check-in Time:</strong> {new Date(result.user.entryTime).toLocaleTimeString()}</p>}
                     </div>
                </CardContent>
              </Card>
            )}
            <AlertDialogFooter>
              <Button onClick={handleCloseDialog} className="w-full">Scan Again</Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </CardContent>
    </Card>
  );
}

    