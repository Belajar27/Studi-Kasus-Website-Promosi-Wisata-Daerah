export type PublishStatus = 'published' | 'draft';
export type MessageStatus = 'unread' | 'read' | 'replied' | 'archived';
export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface Profile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  role: AdminRole;
  avatarUrl: string;
  phone: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Destination {
  id: number;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  location: string;
  ticketPrice: number;
  ticketNote: string;
  operatingHours: string;
  imageUrl: string;
  facilities: string[];
  tips: string;
  latitude: string;
  longitude: string;
  isFeatured: boolean;
  status: PublishStatus;
  sortOrder: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: number;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
  photographer: string;
  isFeatured: boolean;
  status: PublishStatus;
  sortOrder: number;
  createdAt: string;
}

export interface VideoItem {
  id: number;
  title: string;
  description: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnailUrl: string;
  duration: string;
  category: string;
  isFeatured: boolean;
  status: PublishStatus;
  createdAt: string;
}

export interface AboutPage {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  profileText: string;
  historyText: string;
  visionText: string;
  missionItems: string[];
  uniquenessItems: { title: string; description: string }[];
  potentialsText: string;
  heroImageUrl: string;
  stats: { label: string; value: string }[];
  updatedAt: string;
}

export interface SiteSettings {
  id: number;
  key: string;
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  address: string;
  latitude: string;
  longitude: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  whatsappNumber: string;
  email: string;
  phone: string;
  operatingHours: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: number;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  subject: string;
  message: string;
  status: MessageStatus;
  adminNote: string;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  visitorName: string;
  origin: string;
  role: string;
  quote: string;
  rating: number;
  status: PublishStatus;
  createdAt: string;
}

export interface VisitLog {
  id: number;
  visitDate: string;
  pageViews: number;
  uniqueVisitors: number;
}

export type PaymentType = 'qris' | 'bank_transfer';
export type TransactionStatus = 'pending' | 'waiting_verification' | 'paid' | 'cancelled';

export interface VisitorUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  type: PaymentType;
  providerName: string;
  accountNumber: string;
  accountName: string;
  barcodeImageUrl: string;
  qrPayload: string;
  instructions: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: number;
  invoiceCode: string;
  visitorUserId: number | null;
  visitorUid: string;
  destinationId: number | null;
  destinationName: string;
  paymentMethodId: number | null;
  paymentMethodName: string;
  paymentType: PaymentType;
  paymentAccountSnapshot: string;
  paymentBarcodeSnapshot: string;
  paymentQrPayloadSnapshot: string;
  paymentInstructionsSnapshot: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  visitDate: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: TransactionStatus;
  proofImageUrl: string;
  customerNote: string;
  adminNote: string;
  createdByAdmin: boolean;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  stats: {
    destinationsTotal: number;
    destinationsPublished: number;
    galleriesTotal: number;
    videosTotal: number;
    messagesTotal: number;
    messagesUnread: number;
    totalViewsLast14Days: number;
    transactionsTotal: number;
    transactionsWaiting: number;
    paidRevenue: number;
  };
  visitSeries: VisitLog[];
  recentMessages: ContactMessage[];
  recentTransactions: Transaction[];
  topDestinations: Pick<Destination, 'id' | 'name' | 'category' | 'viewCount' | 'status'>[];
}
