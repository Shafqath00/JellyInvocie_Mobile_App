interface FirestoreTimestamp {
  _seconds: number;
  _nanoseconds: number;
}

interface ContactInfo {
  Name: string;
  Email: string;
  address: string;
  Country: string;
  number: string;
}

interface LineItem {
  description: string;
  qty: number;
  rate: number;
}

export interface Invoice {
  paidCount: number;
  unpaidCount: number;
  totalCount: number;
  id: string;
  invoiceNumber: string;
  estimateNumber?: string;
  estimateNo?: string;
  invoiceNo?: string; // duplicate field from API
  clientName: string;
  amount: number;
  status: "paid" | "unpaid" | "pending" | string; // extendable
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  pdfUrl: string;
  uid: string;
  paymentTerms: string;
  taxPercentage: number;
  fromTo: ContactInfo;
  billTo: ContactInfo;
  lineItems: LineItem[];
  subtotal: number;
  logo: string | null;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
  name: string;
  notes: string;
  terms: string;
  total: number;
  discount: number;
  discountAmount: number;
  discountType: "percentage" | "flat" | string;
  tax: number;
  taxAmount: number;
  taxName: string;
  currency: string;
}