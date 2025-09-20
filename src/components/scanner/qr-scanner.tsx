'use client';

import { useEffect, useState, useRef } from 'react';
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
import { CheckCircle, XCircle, Loader2, User as UserIcon, Calendar, MapPin, AlertTriangle } from 'lucide-react';
import type { User, AppEvent } from '@/lib/definitions';
import { Button } from '../ui/button';
import { Alert, AlertTitle } from '../ui/alert';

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


  useEffect(() => {
    if (typeof window === 'undefined') return;

    const startScanner = async () => {
       if (!readerRef.current) {
        return;
      }

      try {
        await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
      } catch (error) {
        console.error('Camera permission denied:', error);
        setHasCameraPermission(false);
        setResult({ status: 'error', message: 'Camera access denied. Please enable camera permissions in your browser settings.' });
        return;
      }
      
      const html5QrCode = new Html5Qrcode(readerRef.current.id);
      scannerRef.current = html5QrCode;
      setIsScanning(true);
      setResult({ status: 'scanning', message: 'Point camera at a QR code' });

      let qrboxFunction = function(viewfinderWidth: number, viewfinderHeight: number) {
        let minEdgePercentage = 0.7; // 70%
        let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
        let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
        return {
            width: qrboxSize,
            height: qrboxSize
        };
      }

      html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: qrboxFunction,
          aspectRatio: 1.0,
        },
        async (decodedText) => {
          if (scannerRef.current?.isScanning) {
            setIsScanning(false);
            try {
              await scannerRef.current.stop();
            } catch(e) {
              console.error("Error stopping scanner", e);
            }
            const validationResult = await validateQrAction(decodedText);
            setResult(validationResult);
          }
        },
        (errorMessage) => {
          // ignore errors
        }
      ).catch(err => {
         setResult({ status: 'error', message: 'Failed to start scanner. Check camera permissions.' });
         console.error(err);
      });
    };

    startScanner();

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Failed to stop scanner cleanly", err));
      }
    };
  }, []);

  const handleCloseDialog = () => {
    setResult({ status: 'idle', message: '' });
    if(scannerRef.current && !scannerRef.current.isScanning) {
       scannerRef.current.start(
         { facingMode: "environment" },
         { fps: 10, qrbox: 250 },
         async (decodedText) => {
           if (scannerRef.current?.isScanning) {
              setIsScanning(false);
              await scannerRef.current.stop();
              const validationResult = await validateQrAction(decodedText);
              setResult(validationResult);
           }
         },
         (errorMessage) => {}
       ).then(() => {
          setIsScanning(true);
          setResult({ status: 'scanning', message: 'Point camera at a QR code' });
       }).catch(err => {
         setResult({ status: 'error', message: 'Failed to restart scanner.' });
       });
    } else if (!scannerRef.current) {
        // Re-initialize if scanner is gone
        window.location.reload();
    }
  };
  
  const ResultIcon = () => {
    switch (result.status) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'invalid':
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

        <AlertDialog open={result.status === 'success' || result.status === 'invalid'} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader className="flex flex-col items-center text-center">
              <ResultIcon />
              <AlertDialogTitle className="text-2xl mt-4">
                 {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
              </AlertDialogTitle>
              <AlertDialogDescription>{result.message}</AlertDialogDescription>
            </AlertDialogHeader>
            {result.status === 'success' && result.user && result.event && (
              <Card className="w-full">
                <CardHeader>
                    <CardTitle>{result.user.name}</CardTitle>
                    <CardDescription>Unique ID: {result.user.uniqueId}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <p><strong>Event:</strong> {result.event.name}</p>
                    <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 mt-1 text-muted-foreground" />
                        <span><strong>Venue:</strong> {result.event.venue}, {result.event.address}</span>
                    </div>
                     <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span><strong>Date & Time:</strong> {new Date(result.event.date).toLocaleDateString()} at {result.event.time}</span>
                    </div>
                    <p><strong>Contact:</strong> {result.user.phoneNumber || 'N/A'}</p>
                    <p><strong>Standard:</strong> {result.user.standard || 'N/A'}</p>
                    <p><strong>Email:</strong> {result.user.email || 'N/A'}</p>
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
