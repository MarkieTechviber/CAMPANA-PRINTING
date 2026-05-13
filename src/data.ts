import {
  AppState,
  InventoryItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Service,
  StatusHistoryItem,
  UploadedFile,
  User
} from "./types";

export const orderStatuses: OrderStatus[] = [
  "Pending Review",
  "Needs Customer Action",
  "Waiting for Approval",
  "Waiting for Payment",
  "Payment Pending Verification",
  "In Production",
  "Quality Check",
  "Ready for Pickup",
  "Completed / Released"
];

export const paymentStatuses: PaymentStatus[] = [
  "Unpaid",
  "Pay In Store",
  "Pending Verification",
  "Paid",
  "Rejected"
];

export const users: User[] = [
  {
    id: "client-markie",
    fullName: "Markie Campanas",
    email: "markie@example.com",
    contactNumber: "0917 000 2026",
    role: "client"
  },
  {
    id: "client-juan",
    fullName: "Juan Dela Cruz",
    email: "juan@example.com",
    contactNumber: "0918 123 4567",
    role: "client"
  },
  {
    id: "admin-main",
    fullName: "Campanas Staff",
    email: "admin@campanas-printing.test",
    contactNumber: "Local counter",
    role: "admin"
  }
];

export const services: Service[] = [
  {
    id: "document-printing",
    name: "Document Printing",
    shortName: "Printing",
    description:
      "School documents, reports, resumes, forms, modules, and everyday print jobs.",
    priceRange: "From PHP 2/page",
    acceptedFiles: ["PDF", "DOCX", "PPTX", "JPG", "PNG"],
    fields: [
      {
        key: "printColor",
        label: "Print color",
        type: "select",
        options: ["Black & white", "Colored"],
        defaultValue: "Black & white",
        required: true
      },
      {
        key: "paperSize",
        label: "Paper size",
        type: "select",
        options: ["A4", "Short", "Long", "Custom"],
        defaultValue: "A4",
        required: true
      },
      {
        key: "printSide",
        label: "Print side",
        type: "select",
        options: ["One-sided", "Back-to-back"],
        defaultValue: "One-sided"
      },
      {
        key: "copies",
        label: "Number of copies",
        type: "number",
        defaultValue: 1,
        required: true
      },
      {
        key: "pageRange",
        label: "Page range",
        type: "text",
        defaultValue: "All pages"
      },
      {
        key: "paperType",
        label: "Paper type",
        type: "select",
        options: ["Normal", "Photo paper", "Special paper"],
        defaultValue: "Normal"
      },
      {
        key: "finishing",
        label: "Finishing",
        type: "select",
        options: ["Staple", "Clip", "None"],
        defaultValue: "None"
      }
    ]
  },
  {
    id: "photocopying",
    name: "Photocopying",
    shortName: "Copying",
    description:
      "Physical or digital document copying with color, side, and size options.",
    priceRange: "From PHP 1.50/page",
    acceptedFiles: ["PDF", "DOCX", "JPG", "PNG"],
    fields: [
      {
        key: "copyType",
        label: "Copy type",
        type: "select",
        options: ["Black & white", "Colored"],
        defaultValue: "Black & white"
      },
      {
        key: "paperSize",
        label: "Paper size",
        type: "select",
        options: ["A4", "Short", "Long"],
        defaultValue: "Short"
      },
      {
        key: "copies",
        label: "Number of copies",
        type: "number",
        defaultValue: 1
      },
      {
        key: "documentSource",
        label: "Document source",
        type: "select",
        options: ["I will bring original", "I will upload file"],
        defaultValue: "I will bring original"
      },
      {
        key: "copySide",
        label: "Copy side",
        type: "select",
        options: ["One-sided", "Back-to-back"],
        defaultValue: "One-sided"
      },
      {
        key: "specialRequest",
        label: "Special request",
        type: "select",
        options: ["None", "ID copy", "Enlarge", "Reduce"],
        defaultValue: "None"
      }
    ]
  },
  {
    id: "scanning",
    name: "Scanning",
    shortName: "Scanning",
    description:
      "Turn physical documents into PDF, JPG, or PNG files for download, email, USB, or pickup.",
    priceRange: "Staff review",
    acceptedFiles: [],
    fields: [
      {
        key: "scanOutput",
        label: "Scan output",
        type: "select",
        options: ["PDF", "JPG", "PNG"],
        defaultValue: "PDF"
      },
      {
        key: "scanType",
        label: "Scan type",
        type: "select",
        options: ["Black & white", "Colored"],
        defaultValue: "Colored"
      },
      {
        key: "quality",
        label: "Quality",
        type: "select",
        options: ["Standard", "High quality"],
        defaultValue: "Standard"
      },
      {
        key: "estimatedPages",
        label: "Estimated pages",
        type: "number",
        defaultValue: 1
      },
      {
        key: "deliveryMethod",
        label: "Delivery method",
        type: "select",
        options: ["Download", "Email", "USB", "Pickup"],
        defaultValue: "Download"
      }
    ]
  },
  {
    id: "lamination",
    name: "Lamination",
    shortName: "Lamination",
    description:
      "Protect IDs, certificates, photos, and printed documents with clean lamination.",
    priceRange: "From PHP 20",
    acceptedFiles: ["PDF", "JPG", "PNG", "DOCX"],
    fields: [
      {
        key: "laminationSize",
        label: "Lamination size",
        type: "select",
        options: ["ID size", "A4", "Short", "Long", "Custom"],
        defaultValue: "ID size"
      },
      {
        key: "quantity",
        label: "Quantity",
        type: "number",
        defaultValue: 1
      },
      {
        key: "itemType",
        label: "Item type",
        type: "select",
        options: ["ID", "Certificate", "Document", "Photo"],
        defaultValue: "ID"
      },
      {
        key: "cuttingOption",
        label: "Cutting option",
        type: "select",
        options: ["Standard cut", "With border"],
        defaultValue: "Standard cut"
      },
      {
        key: "source",
        label: "Source",
        type: "select",
        options: ["I will bring item", "Print first then laminate"],
        defaultValue: "Print first then laminate"
      }
    ]
  },
  {
    id: "binding",
    name: "Binding",
    shortName: "Binding",
    description:
      "Spiral, ring, soft, or hard binding for research papers, portfolios, and reports.",
    priceRange: "From PHP 50",
    acceptedFiles: ["PDF", "DOCX"],
    fields: [
      {
        key: "bindingType",
        label: "Binding type",
        type: "select",
        options: ["Spiral", "Ring", "Soft bind", "Hard bind"],
        defaultValue: "Spiral"
      },
      {
        key: "documentSize",
        label: "Document size",
        type: "select",
        options: ["A4", "Short", "Long"],
        defaultValue: "A4"
      },
      {
        key: "sets",
        label: "Number of sets",
        type: "number",
        defaultValue: 1
      },
      {
        key: "coverOption",
        label: "Cover option",
        type: "select",
        options: ["Clear cover", "Colored cover", "No cover"],
        defaultValue: "Clear cover"
      },
      {
        key: "printIncluded",
        label: "Print included",
        type: "select",
        options: ["Print + Bind", "Bind only"],
        defaultValue: "Print + Bind"
      },
      {
        key: "estimatedPageCount",
        label: "Estimated page count",
        type: "number",
        defaultValue: 20
      }
    ]
  },
  {
    id: "layout-formatting",
    name: "Layout / Digital Formatting",
    shortName: "Layout",
    description:
      "Resume, certificate, invitation, poster, and document formatting help.",
    priceRange: "Staff review",
    acceptedFiles: ["PDF", "DOCX", "PPTX", "JPG", "PNG"],
    fields: [
      {
        key: "designType",
        label: "Design type",
        type: "select",
        options: ["Resume", "Certificate", "Invitation", "Poster", "Document format"],
        defaultValue: "Resume"
      },
      {
        key: "stylePreference",
        label: "Style preference",
        type: "select",
        options: ["Formal", "Modern", "Simple", "Colorful"],
        defaultValue: "Modern"
      },
      {
        key: "size",
        label: "Size",
        type: "select",
        options: ["A4", "Letter", "Poster size", "Custom"],
        defaultValue: "A4"
      },
      {
        key: "textContent",
        label: "Text content",
        type: "textarea",
        placeholder: "Type the text details or describe what to use."
      },
      {
        key: "revisionOption",
        label: "Revision option",
        type: "select",
        options: ["Basic revision", "Extra revision"],
        defaultValue: "Basic revision"
      }
    ]
  },
  {
    id: "business-prints",
    name: "Business Prints",
    shortName: "Business",
    description:
      "Flyers, brochures, posters, tarpaulins, business cards, and promotional materials.",
    priceRange: "Staff review",
    acceptedFiles: ["PDF", "JPG", "PNG", "AI", "PSD"],
    fields: [
      {
        key: "productType",
        label: "Product type",
        type: "select",
        options: ["Flyer", "Brochure", "Poster", "Tarpaulin", "Business card"],
        defaultValue: "Flyer"
      },
      {
        key: "size",
        label: "Size",
        type: "select",
        options: ["A4", "A5", "Custom size"],
        defaultValue: "A4"
      },
      {
        key: "printColor",
        label: "Print color",
        type: "select",
        options: ["Full color", "Black & white"],
        defaultValue: "Full color"
      },
      {
        key: "quantity",
        label: "Quantity",
        type: "number",
        defaultValue: 50
      },
      {
        key: "material",
        label: "Material",
        type: "select",
        options: ["Standard", "Glossy", "Thick paper"],
        defaultValue: "Standard"
      },
      {
        key: "designIncluded",
        label: "Design status",
        type: "select",
        options: ["I have design", "I need design help"],
        defaultValue: "I have design"
      },
      {
        key: "finishing",
        label: "Finishing",
        type: "select",
        options: ["Cutting", "Lamination", "None"],
        defaultValue: "Cutting"
      }
    ]
  },
  {
    id: "custom-rush-order",
    name: "Custom / Rush Order",
    shortName: "Custom",
    description:
      "Urgent jobs, mixed services, and requests that need staff review.",
    priceRange: "Staff review",
    acceptedFiles: ["PDF", "DOCX", "PPTX", "JPG", "PNG"],
    fields: [
      {
        key: "requestType",
        label: "Request type",
        type: "select",
        options: ["Custom printing", "Urgent printing", "Mixed service"],
        defaultValue: "Custom printing"
      },
      {
        key: "description",
        label: "Describe request",
        type: "textarea",
        placeholder: "Tell us what needs to be printed, designed, copied, or prepared."
      },
      {
        key: "rushLevel",
        label: "Rush level",
        type: "select",
        options: ["Normal", "Urgent", "Same Day"],
        defaultValue: "Urgent"
      },
      {
        key: "contactPreference",
        label: "Contact preference",
        type: "select",
        options: ["Chat", "Call", "Email"],
        defaultValue: "Chat"
      },
      {
        key: "budgetRange",
        label: "Optional budget range",
        type: "text",
        placeholder: "Example: PHP 500 to PHP 800"
      }
    ]
  }
];

export const inventory: InventoryItem[] = [
  { id: "bond-paper", name: "Bond Paper", unit: "reams", stock: 14, lowStockAt: 5 },
  { id: "photo-paper", name: "Photo Paper", unit: "packs", stock: 6, lowStockAt: 3 },
  { id: "ink", name: "Printer Ink", unit: "bottles", stock: 9, lowStockAt: 4 },
  { id: "lamination-film", name: "Lamination Film", unit: "packs", stock: 3, lowStockAt: 4 },
  { id: "binding-rings", name: "Binding Rings", unit: "boxes", stock: 8, lowStockAt: 3 }
];

const now = new Date();

function daysFromNow(days: number, hour = 15) {
  const date = new Date(now);
  date.setDate(now.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createOrderCode(index: number) {
  const year = new Date().getFullYear();
  return `CPS-${year}-${String(index).padStart(4, "0")}`;
}

export function createClaimCode(orderNumber: string) {
  return orderNumber.replace("CPS-", "CLAIM-");
}

export function formatCurrency(amount?: number) {
  if (!amount) {
    return "Waiting for staff review";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDateTime(value: string) {
  if (!value) {
    return "No deadline set";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatFileSize(size: number) {
  if (size < 1024 * 1024) {
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export function makeStatusHistory(
  status: OrderStatus,
  note: string,
  actor: "client" | "admin"
): StatusHistoryItem {
  return {
    id: createId("history"),
    status,
    note,
    actor,
    createdAt: new Date().toISOString()
  };
}

export function makeFile(file: File): UploadedFile {
  return {
    id: createId("file"),
    name: file.name,
    type: file.type || file.name.split(".").pop()?.toUpperCase() || "Unknown",
    size: file.size,
    uploadedAt: new Date().toISOString()
  };
}

const sampleOrders: Order[] = [
  {
    id: "order-sample-1",
    orderCode: createOrderCode(41),
    clientId: "client-juan",
    serviceId: "document-printing",
    serviceName: "Document Printing",
    options: {
      printColor: "Colored",
      paperSize: "A4",
      printSide: "One-sided",
      copies: 3,
      pageRange: "All pages",
      paperType: "Normal",
      finishing: "Staple"
    },
    files: [
      {
        id: "file-research",
        name: "research_paper.pdf",
        type: "application/pdf",
        size: 1843200,
        uploadedAt: daysFromNow(-1)
      }
    ],
    status: "Pending Review",
    paymentStatus: "Unpaid",
    paymentMethod: "Pay In Store",
    deadline: daysFromNow(0, 16),
    rushLevel: "Urgent",
    specialInstructions: "Please staple the copies.",
    messages: [
      {
        id: "message-1",
        sender: "client",
        body: "Please let me know if the file is complete.",
        createdAt: daysFromNow(-1, 9)
      }
    ],
    statusHistory: [
      {
        id: "history-1",
        status: "Pending Review",
        note: "Order submitted by client.",
        actor: "client",
        createdAt: daysFromNow(-1, 9)
      }
    ],
    internalNotes: [],
    createdAt: daysFromNow(-1, 9),
    updatedAt: daysFromNow(-1, 9)
  },
  {
    id: "order-sample-2",
    orderCode: createOrderCode(42),
    clientId: "client-markie",
    serviceId: "lamination",
    serviceName: "Lamination",
    options: {
      laminationSize: "ID size",
      quantity: 2,
      itemType: "ID",
      cuttingOption: "With border",
      source: "Print first then laminate"
    },
    files: [
      {
        id: "file-id",
        name: "student_id_front.png",
        type: "image/png",
        size: 524000,
        uploadedAt: daysFromNow(-2, 13)
      }
    ],
    status: "Waiting for Approval",
    paymentStatus: "Unpaid",
    paymentMethod: "Pay Online",
    deadline: daysFromNow(1, 11),
    rushLevel: "Normal",
    specialInstructions: "Please keep the edges clean.",
    quotation: {
      amount: 95,
      notes: "Includes printing two ID copies and lamination.",
      sentAt: daysFromNow(-1, 14)
    },
    messages: [
      {
        id: "message-2",
        sender: "admin",
        body: "Quotation sent. Please approve if everything looks good.",
        createdAt: daysFromNow(-1, 14)
      }
    ],
    statusHistory: [
      {
        id: "history-2",
        status: "Pending Review",
        note: "Order submitted by client.",
        actor: "client",
        createdAt: daysFromNow(-2, 13)
      },
      {
        id: "history-3",
        status: "Waiting for Approval",
        note: "Quotation sent by staff.",
        actor: "admin",
        createdAt: daysFromNow(-1, 14)
      }
    ],
    internalNotes: ["Check image resolution before printing."],
    createdAt: daysFromNow(-2, 13),
    updatedAt: daysFromNow(-1, 14)
  },
  {
    id: "order-sample-3",
    orderCode: createOrderCode(43),
    clientId: "client-markie",
    serviceId: "binding",
    serviceName: "Binding",
    options: {
      bindingType: "Spiral",
      documentSize: "A4",
      sets: 1,
      coverOption: "Clear cover",
      printIncluded: "Print + Bind",
      estimatedPageCount: 68
    },
    files: [
      {
        id: "file-thesis",
        name: "thesis_final.pdf",
        type: "application/pdf",
        size: 3910000,
        uploadedAt: daysFromNow(-3, 10)
      }
    ],
    status: "In Production",
    paymentStatus: "Paid",
    paymentMethod: "Pay Online",
    deadline: daysFromNow(0, 18),
    rushLevel: "Normal",
    specialInstructions: "Use clear front cover and black back cover.",
    quotation: {
      amount: 245,
      notes: "Includes 68 pages, clear cover, black back cover, and spiral binding.",
      sentAt: daysFromNow(-3, 11),
      approvedAt: daysFromNow(-3, 12)
    },
    paymentProof: {
      method: "GCash",
      referenceNumber: "GCASH-884201",
      fileName: "gcash_receipt.jpg",
      uploadedAt: daysFromNow(-3, 12)
    },
    messages: [],
    statusHistory: [
      {
        id: "history-4",
        status: "Pending Review",
        note: "Order submitted by client.",
        actor: "client",
        createdAt: daysFromNow(-3, 10)
      },
      {
        id: "history-5",
        status: "Waiting for Approval",
        note: "Quotation sent by staff.",
        actor: "admin",
        createdAt: daysFromNow(-3, 11)
      },
      {
        id: "history-6",
        status: "Waiting for Payment",
        note: "Quotation approved by client.",
        actor: "client",
        createdAt: daysFromNow(-3, 12)
      },
      {
        id: "history-7",
        status: "In Production",
        note: "Payment verified. Production started.",
        actor: "admin",
        createdAt: daysFromNow(-2, 10)
      }
    ],
    internalNotes: ["Deduct binding ring and A4 paper after release."],
    createdAt: daysFromNow(-3, 10),
    updatedAt: daysFromNow(-2, 10)
  }
];

export function createInitialState(): AppState {
  return {
    users,
    services,
    inventory,
    orders: sampleOrders
  };
}
