import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  role: text('role').notNull().default('editor'), // 'super_admin' | 'admin' | 'editor'
  avatarUrl: text('avatar_url').notNull().default(''),
  phone: text('phone').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const destinations = pgTable('destinations', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  shortDescription: text('short_description').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull(),
  ticketPrice: integer('ticket_price').notNull().default(0),
  ticketNote: text('ticket_note').notNull().default(''),
  operatingHours: text('operating_hours').notNull(),
  imageUrl: text('image_url').notNull(),
  facilities: jsonb('facilities').$type<string[]>().notNull().default([]),
  tips: text('tips').notNull().default(''),
  latitude: text('latitude').notNull().default(''),
  longitude: text('longitude').notNull().default(''),
  isFeatured: boolean('is_featured').notNull().default(false),
  status: text('status').notNull().default('published'), // 'published' | 'draft'
  sortOrder: integer('sort_order').notNull().default(0),
  viewCount: integer('view_count').notNull().default(0),
  createdBy: integer('created_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const galleries = pgTable('galleries', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  caption: text('caption').notNull().default(''),
  category: text('category').notNull(),
  imageUrl: text('image_url').notNull(),
  photographer: text('photographer').notNull().default(''),
  isFeatured: boolean('is_featured').notNull().default(false),
  status: text('status').notNull().default('published'), // 'published' | 'draft'
  sortOrder: integer('sort_order').notNull().default(0),
  createdBy: integer('created_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const videos = pgTable('videos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  youtubeUrl: text('youtube_url').notNull(),
  youtubeId: text('youtube_id').notNull(),
  thumbnailUrl: text('thumbnail_url').notNull(),
  duration: text('duration').notNull().default(''),
  category: text('category').notNull().default('Promosi'),
  isFeatured: boolean('is_featured').notNull().default(false),
  status: text('status').notNull().default('published'), // 'published' | 'draft'
  createdBy: integer('created_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const pages = pgTable('pages', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  profileText: text('profile_text').notNull().default(''),
  historyText: text('history_text').notNull().default(''),
  visionText: text('vision_text').notNull().default(''),
  missionItems: jsonb('mission_items').$type<string[]>().notNull().default([]),
  uniquenessItems: jsonb('uniqueness_items')
    .$type<{ title: string; description: string }[]>()
    .notNull()
    .default([]),
  potentialsText: text('potentials_text').notNull().default(''),
  heroImageUrl: text('hero_image_url').notNull().default(''),
  stats: jsonb('stats')
    .$type<{ label: string; value: string }[]>()
    .notNull()
    .default([]),
  updatedBy: integer('updated_by').references(() => profiles.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const settings = pgTable('settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique().default('main'),
  siteName: text('site_name').notNull(),
  tagline: text('tagline').notNull(),
  heroTitle: text('hero_title').notNull(),
  heroSubtitle: text('hero_subtitle').notNull(),
  heroImageUrl: text('hero_image_url').notNull(),
  address: text('address').notNull(),
  latitude: text('latitude').notNull(),
  longitude: text('longitude').notNull(),
  googleMapsEmbedUrl: text('google_maps_embed_url').notNull(),
  googleMapsDirectionsUrl: text('google_maps_directions_url').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  operatingHours: text('operating_hours').notNull(),
  instagramUrl: text('instagram_url').notNull().default(''),
  facebookUrl: text('facebook_url').notNull().default(''),
  tiktokUrl: text('tiktok_url').notNull().default(''),
  youtubeUrl: text('youtube_url').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  senderPhone: text('sender_phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('unread'), // 'unread' | 'read' | 'replied' | 'archived'
  adminNote: text('admin_note').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const mediaUploads = pgTable('media_uploads', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  uploadedBy: integer('uploaded_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const visitLogs = pgTable('visit_logs', {
  id: serial('id').primaryKey(),
  visitDate: text('visit_date').notNull().unique(), // YYYY-MM-DD
  pageViews: integer('page_views').notNull().default(0),
  uniqueVisitors: integer('unique_visitors').notNull().default(0),
});

export const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  visitorName: text('visitor_name').notNull(),
  origin: text('origin').notNull(),
  role: text('role').notNull().default('Wisatawan'),
  quote: text('quote').notNull(),
  rating: integer('rating').notNull().default(5),
  status: text('status').notNull().default('published'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const visitorUsers = pgTable('visitor_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().default(''),
  avatarUrl: text('avatar_url').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const paymentMethods = pgTable('payment_methods', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(), // 'qris' | 'bank_transfer'
  providerName: text('provider_name').notNull(), // e.g., 'QRIS Nasional', 'Bank BRI', 'Bank BCA'
  accountNumber: text('account_number').notNull().default(''),
  accountName: text('account_name').notNull(),
  barcodeImageUrl: text('barcode_image_url').notNull().default(''),
  qrPayload: text('qr_payload').notNull().default(''),
  instructions: text('instructions').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdBy: integer('created_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  invoiceCode: text('invoice_code').notNull().unique(),
  visitorUserId: integer('visitor_user_id').references(() => visitorUsers.id, {
    onDelete: 'set null',
  }),
  visitorUid: text('visitor_uid').notNull().default(''),
  destinationId: integer('destination_id').references(() => destinations.id, {
    onDelete: 'set null',
  }),
  destinationName: text('destination_name').notNull(),
  paymentMethodId: integer('payment_method_id').references(() => paymentMethods.id, {
    onDelete: 'set null',
  }),
  paymentMethodName: text('payment_method_name').notNull(),
  paymentType: text('payment_type').notNull(), // 'qris' | 'bank_transfer'
  paymentAccountSnapshot: text('payment_account_snapshot').notNull().default(''),
  paymentBarcodeSnapshot: text('payment_barcode_snapshot').notNull().default(''),
  paymentQrPayloadSnapshot: text('payment_qr_payload_snapshot').notNull().default(''),
  paymentInstructionsSnapshot: text('payment_instructions_snapshot').notNull().default(''),
  buyerName: text('buyer_name').notNull(),
  buyerEmail: text('buyer_email').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  visitDate: text('visit_date').notNull(), // YYYY-MM-DD
  quantity: integer('quantity').notNull().default(1),
  unitPrice: integer('unit_price').notNull().default(0),
  totalAmount: integer('total_amount').notNull().default(0),
  status: text('status').notNull().default('pending'), // 'pending' | 'waiting_verification' | 'paid' | 'cancelled'
  proofImageUrl: text('proof_image_url').notNull().default(''),
  customerNote: text('customer_note').notNull().default(''),
  adminNote: text('admin_note').notNull().default(''),
  createdByAdmin: boolean('created_by_admin').notNull().default(false),
  paidAt: timestamp('paid_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const profilesRelations = relations(profiles, ({ many }) => ({
  destinations: many(destinations),
  galleries: many(galleries),
  videos: many(videos),
  paymentMethods: many(paymentMethods),
}));

export const destinationsRelations = relations(destinations, ({ one, many }) => ({
  author: one(profiles, {
    fields: [destinations.createdBy],
    references: [profiles.id],
  }),
  transactions: many(transactions),
}));

export const galleriesRelations = relations(galleries, ({ one }) => ({
  author: one(profiles, {
    fields: [galleries.createdBy],
    references: [profiles.id],
  }),
}));

export const videosRelations = relations(videos, ({ one }) => ({
  author: one(profiles, {
    fields: [videos.createdBy],
    references: [profiles.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  visitor: one(visitorUsers, {
    fields: [transactions.visitorUserId],
    references: [visitorUsers.id],
  }),
  destination: one(destinations, {
    fields: [transactions.destinationId],
    references: [destinations.id],
  }),
  paymentMethod: one(paymentMethods, {
    fields: [transactions.paymentMethodId],
    references: [paymentMethods.id],
  }),
}));
