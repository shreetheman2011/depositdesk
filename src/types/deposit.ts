export interface Bank {
  id: string;
  name: string;
  logoColor: string;
}

export interface Deposit {
  id: string;
  bankId: string;
  amount: number;
  interestRate: number;
  receiptDate: string; // Current / updated receipt date
  originalStartDate: string; // Keeps track of the very first date of creation
  expiryDate: string;  // Maturity date
  maturityAmount?: number; // Estimated amount at maturity
  referenceNumber: string;
  scannedImageUri?: string;
  notificationIds: string[];
  isRenewed?: boolean;
}