export type DocumentType = 'DNI' | 'CE' | 'PASSPORT';

export const DOCUMENT_TYPES: DocumentType[] = ['DNI', 'CE', 'PASSPORT'];

export interface OrderFormRequest {
  shippingAddress: string;
  contactPhone: string;
  documentType: DocumentType;
  documentNumber: string;
  notificationEmail: string;
}
