import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Scan, Send, Smartphone } from 'lucide-react';

interface PhoneScannerProps {
  connectionId: string;
}

export function PhoneScanner({ connectionId }: PhoneScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedCode, setScannedCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentCodes, setSentCodes] = useState<string[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      setIsScanning(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        startBarcodeDetection();
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Unable to access camera. Please check permissions.');
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const startBarcodeDetection = () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const detectBarcode = () => {
      if (!videoRef.current || !ctx || !isScanning) return;
      
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      
      ctx.drawImage(videoRef.current, 0, 0);
      
      // Simulate barcode detection - in a real app, you'd use a barcode detection library
      // For demo purposes, we'll use manual input
      setTimeout(detectBarcode, 100);
    };

    videoRef.current.addEventListener('loadedmetadata', detectBarcode);
  };

  const handleManualInput = () => {
    const barcode = prompt('Enter barcode manually:');
    if (barcode) {
      setScannedCode(barcode);
    }
  };

  const sendBarcodeToPC = () => {
    if (!scannedCode || !connectionId) return;

    // Send barcode data to PC via localStorage (simple cross-device communication)
    const data = {
      barcode: scannedCode,
      timestamp: Date.now(),
      connectionId: connectionId
    };

    localStorage.setItem(`barcode_scan_${connectionId}`, JSON.stringify(data));
    setSentCodes(prev => [...prev, scannedCode]);
    setScannedCode('');
    
    // Show success feedback
    alert(`Barcode ${data.barcode} sent to PC!`);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold flex items-center">
              <Smartphone className="w-6 h-6 mr-2" />
              Phone Scanner
            </h1>
            <div className="text-sm opacity-90">
              ID: {connectionId.slice(0, 6)}...
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {error ? (
            <div className="text-center py-8">
              <Camera className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={startCamera}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                {isScanning ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-64 bg-black rounded-lg object-cover"
                    />
                    
                    {/* Scanning overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-48 h-32 border-2 border-red-500 rounded-lg relative">
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-red-500"></div>
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-red-500"></div>
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-red-500"></div>
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-red-500"></div>
                        <div className="absolute inset-x-0 top-1/2 h-0.5 bg-red-500 animate-pulse"></div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">Camera not active</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-2">
                {!isScanning ? (
                  <button
                    onClick={startCamera}
                    className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Start Camera
                  </button>
                ) : (
                  <button
                    onClick={stopCamera}
                    className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Stop Camera
                  </button>
                )}
                
                <button
                  onClick={handleManualInput}
                  className="px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Scan className="w-5 h-5" />
                </button>
              </div>

              {scannedCode && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-green-800">Scanned Code:</span>
                  </div>
                  <code className="block text-lg font-mono bg-white p-2 rounded border">
                    {scannedCode}
                  </code>
                  <button
                    onClick={sendBarcodeToPC}
                    className="w-full mt-3 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send to PC
                  </button>
                </div>
              )}

              {sentCodes.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-blue-800 mb-2">Sent to PC:</h3>
                  <div className="space-y-1">
                    {sentCodes.slice(-3).map((code, index) => (
                      <div key={index} className="text-sm font-mono bg-white p-2 rounded border">
                        {code}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}