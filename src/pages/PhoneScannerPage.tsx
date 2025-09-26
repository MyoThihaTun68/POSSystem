import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { PhoneScanner } from '../components/Barcode/PhoneScanner';

export function PhoneScannerPage() {
  const [searchParams] = useSearchParams();
  const connectionId = searchParams.get('id') || '';

  if (!connectionId) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 text-center">
          <h1 className="text-xl font-semibold text-red-600 mb-2">Invalid Connection</h1>
          <p className="text-gray-600">No connection ID provided. Please scan the QR code from your PC.</p>
        </div>
      </div>
    );
  }

  return <PhoneScanner connectionId={connectionId} />;
}