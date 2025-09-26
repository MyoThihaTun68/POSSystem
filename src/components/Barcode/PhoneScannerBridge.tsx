import React, { useState, useEffect } from 'react';
import { QrCode, Smartphone, Wifi, X, Check } from 'lucide-react';

interface PhoneScannerBridgeProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
}

export function PhoneScannerBridge({ isOpen, onClose, onScan }: PhoneScannerBridgeProps) {
  const [connectionId, setConnectionId] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [scannedData, setScannedData] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      generateConnectionId();
      startListening();
    } else {
      stopListening();
    }

    return () => {
      stopListening();
    };
  }, [isOpen]);

  const generateConnectionId = () => {
    const id = Math.random().toString(36).substring(2, 15);
    setConnectionId(id);
    
    // Generate QR code URL for phone to connect
    const phoneUrl = `${window.location.origin}/phone-scanner?id=${id}`;
    setQrCodeUrl(phoneUrl);
  };

  const startListening = () => {
    // Use localStorage and polling for simple cross-device communication
    const pollForData = () => {
      const data = localStorage.getItem(`barcode_scan_${connectionId}`);
      if (data) {
        const barcodeData = JSON.parse(data);
        if (barcodeData.timestamp > Date.now() - 5000) { // Only process recent scans
          onScan(barcodeData.barcode);
          setScannedData(prev => [...prev, barcodeData.barcode]);
          localStorage.removeItem(`barcode_scan_${connectionId}`);
        }
      }
    };

    const interval = setInterval(pollForData, 1000);
    return () => clearInterval(interval);
  };

  const stopListening = () => {
    setIsConnected(false);
    setScannedData([]);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(qrCodeUrl);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center">
            <Smartphone className="w-5 h-5 mr-2" />
            Phone Scanner
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="text-center">
            <div className="bg-gray-100 p-4 rounded-lg mb-4">
              <QrCode className="w-32 h-32 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                QR Code would appear here
              </p>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Connection Instructions:</h3>
              <ol className="text-sm text-blue-800 text-left space-y-1">
                <li>1. Open your phone's camera or QR scanner</li>
                <li>2. Scan the QR code above</li>
                <li>3. Open the link on your phone</li>
                <li>4. Use your phone to scan barcodes</li>
                <li>5. Scanned data will appear here instantly</li>
              </ol>
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Connection ID:</span>
              <code className="text-xs bg-gray-100 px-2 py-1 rounded">{connectionId}</code>
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium">Status:</span>
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span className="text-sm">{isConnected ? 'Connected' : 'Waiting for connection'}</span>
              </div>
            </div>

            <button
              onClick={copyToClipboard}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors mb-4"
            >
              Copy Phone Scanner URL
            </button>
          </div>

          {scannedData.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Recent Scans:</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {scannedData.slice(-5).map((barcode, index) => (
                  <div key={index} className="flex items-center justify-between bg-green-50 p-2 rounded">
                    <code className="text-sm">{barcode}</code>
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              onClick={generateConnectionId}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              New Session
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}