export type DocumentType = 'DNI' | 'CE' | 'PASSPORT';

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  DNI: 'DNI',
  CE: 'Carné de extranjería',
  PASSPORT: 'Pasaporte',
};

export interface OrderFormRequest {
  shippingAddress: string;
  contactPhone: string;
  documentType: DocumentType;
  documentNumber: string;
  notificationEmail: string;
}
