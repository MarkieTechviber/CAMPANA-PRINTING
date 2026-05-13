export type Role = "client" | "admin";

export type OrderStatus =
  | "Pending Review"
  | "Needs Customer Action"
  | "Waiting for Approval"
  | "Waiting for Payment"
  | "Payment Pending Verification"
  | "In Production"
  | "Quality Check"
  | "Ready for Pickup"
  | "Completed / Released"
  | "Cancelled"
  | "Needs Revision / Rework";

export type PaymentStatus =
  | "Unpaid"
  | "Pay In Store"
  | "Pending Verification"
  | "Paid"
  | "Rejected";

export type RushLevel = "Normal" | "Urgent" | "Same Day";

export type FieldType =
  | "select"
  | "number"
  | "text"
  | "textarea"
  | "date"
  | "checkbox";

export interface User {
  id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  role: Role;
}

export interface ServiceField {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  placeholder?: string;
  defaultValue?: string | number | boolean;
  required?: boolean;
}

export interface Service {
  id: string;
  name: string;
  shortName: string;
  description: string;
  priceRange: string;
  acceptedFiles: string[];
  fields: ServiceField[];
}

export interface UploadedFile {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
}

export interface Quotation {
  amount: number;
  notes: string;
  sentAt: string;
  approvedAt?: string;
}

export interface PaymentProof {
  method: string;
  referenceNumber: string;
  fileName: string;
  uploadedAt: string;
  proofFileId?: string;
  status?: PaymentStatus;
}

export interface Message {
  id: string;
  sender: Role;
  body: string;
  createdAt: string;
}

export interface StatusHistoryItem {
  id: string;
  status: OrderStatus;
  note: string;
  createdAt: string;
  actor: Role;
}

export interface Feedback {
  rating: number;
  orderCorrect: boolean;
  readyOnTime: boolean;
  comment: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  clientId: string;
  clientName?: string;
  clientEmail?: string;
  clientContact?: string;
  serviceId: string;
  serviceName: string;
  options: Record<string, string | number | boolean>;
  files: UploadedFile[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "Undecided" | "Pay Online" | "Pay In Store";
  deadline: string;
  rushLevel: RushLevel;
  specialInstructions: string;
  quotation?: Quotation;
  paymentProof?: PaymentProof;
  claimCode?: string;
  messages: Message[];
  statusHistory: StatusHistoryItem[];
  internalNotes: string[];
  feedback?: Feedback;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: string;
  stock: number;
  lowStockAt: number;
}

export interface AppState {
  users: User[];
  services: Service[];
  orders: Order[];
  inventory: InventoryItem[];
}

export interface OrderDraft {
  serviceId: string;
  options: Record<string, string | number | boolean>;
  files: UploadedFile[];
  deadline: string;
  rushLevel: RushLevel;
  paymentMethod: "Pay Online" | "Pay In Store";
  specialInstructions: string;
}