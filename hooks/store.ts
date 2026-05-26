import { create } from "zustand";

interface InvoiceStoreState {
  /**
   * Last generated invoice number (0 means none yet)
   */
  invoiceList: number;
  /**
   * Update the current invoice number
   */
  setInvoiceList: (data: number) => void;
}

export const useInvoiceStore = create<InvoiceStoreState>((set: any) => ({
  invoiceList: 0,
  setInvoiceList: (data: any) => set({ invoiceList: data }),
}));