// Utility functions for barcode operations

export function generateBarcode(): string {
  // Generate a random 12-digit barcode (UPC-A format)
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return (timestamp.slice(-9) + random).slice(0, 12);
}

export function generateEAN13(): string {
  // Generate a random 13-digit EAN-13 barcode
  let barcode = '';
  for (let i = 0; i < 12; i++) {
    barcode += Math.floor(Math.random() * 10);
  }
  
  // Calculate check digit
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(barcode[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  
  return barcode + checkDigit;
}

export function validateBarcode(barcode: string): boolean {
  // Basic barcode validation
  if (!barcode || barcode.length < 8) return false;
  return /^\d+$/.test(barcode);
}

export function formatBarcode(barcode: string): string {
  // Format barcode for display
  if (barcode.length === 12) {
    // UPC-A format: 123456 789012
    return barcode.replace(/(\d{6})(\d{6})/, '$1 $2');
  } else if (barcode.length === 13) {
    // EAN-13 format: 1 234567 890123
    return barcode.replace(/(\d{1})(\d{6})(\d{6})/, '$1 $2 $3');
  }
  return barcode;
}