export type UserRole = 'buyer' | 'factory' | 'admin';
export type FactoryStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type PhotoType = 'facility' | 'production' | 'verification_visit' | 'certificate';
export type ProductStatus = 'draft' | 'published' | 'archived';
export type RfqStatus =
  | 'new'
  | 'reviewing'
  | 'matched'
  | 'quoted'
  | 'negotiating'
  | 'won'
  | 'lost'
  | 'closed';
export type MatchStatus = 'sent' | 'viewed' | 'quoted' | 'declined';
export type QuoteStatus = 'submitted' | 'forwarded_to_buyer' | 'accepted' | 'rejected';
export type MessageChannel = 'buyer_admin' | 'factory_admin';
export type DealStatus =
  | 'pending'
  | 'signed'
  | 'in_production'
  | 'completed'
  | 'paid'
  | 'cancelled';
export type BlogStatus = 'draft' | 'published';

export interface VerificationChecklist {
  trade_licence_checked: boolean;
  physical_visit_completed: boolean;
  visit_date: string | null;
  photos_taken: boolean;
  certificates_verified: boolean;
}

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  company_name: string | null;
  phone: string | null;
  country: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Industry {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  seo_content: string;
  icon_name: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

/** Public-safe factory record returned by public.public_factories (no phone/email/street address) */
export interface PublicFactory {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  year_established: number | null;
  employees: number | null;
  capacity: string;
  moq: number | null;
  lead_time_days: number | null;
  certifications: string[];
  status: FactoryStatus;
  verified_at: string | null;
  is_featured: boolean;
  is_demo: boolean;
  verification_summary: VerificationChecklist;
  created_at: string;
  updated_at: string;
}

/** Full factory record restricted to factory owner and admin */
export interface FactoryFull extends Omit<PublicFactory, 'verification_summary'> {
  owner_id: string | null;
  address: string;
  lat: number | null;
  lng: number | null;
  verification_checklist: VerificationChecklist;
  verification_notes: string | null;
  contact_email: string | null;
  contact_phone: string | null;
}

export interface FactoryPhoto {
  id: string;
  factory_id: string;
  storage_path: string;
  caption: string | null;
  photo_type: PhotoType;
  display_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  factory_id: string;
  industry_id: string | null;
  title: string;
  slug: string;
  description: string;
  images: string[];
  moq: number | null;
  price_range: string | null;
  status: ProductStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Rfq {
  id: string;
  reference_code: string;
  buyer_id: string | null;
  title: string;
  industry_id: string | null;
  description: string;
  target_price: number | null;
  currency: string;
  quantity: number;
  moq_flexibility: string;
  private_label: boolean;
  packaging_requirements: string | null;
  certifications_needed: string[];
  sample_needed: boolean;
  delivery_country_port: string;
  required_delivery_timeline: string;
  buyer_name: string;
  buyer_company: string;
  buyer_country: string;
  buyer_email: string;
  buyer_phone: string;
  buyer_website: string | null;
  referral_source: string | null;
  consent_accepted: boolean;
  status: RfqStatus;
  admin_notes: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface FactoryAssignedRfq {
  match_id: string;
  factory_id: string;
  match_status: MatchStatus;
  matched_at: string;
  rfq_id: string;
  reference_code: string;
  title: string;
  industry_id: string | null;
  description: string;
  target_price: number | null;
  currency: string;
  quantity: number;
  moq_flexibility: string;
  private_label: boolean;
  packaging_requirements: string | null;
  certifications_needed: string[];
  sample_needed: boolean;
  delivery_country_port: string;
  required_delivery_timeline: string;
  buyer_country: string;
  rfq_status: RfqStatus;
  created_at: string;
}

export interface RfqFile {
  id: string;
  rfq_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface RfqMatch {
  id: string;
  rfq_id: string;
  factory_id: string;
  status: MatchStatus;
  matched_at: string;
  matched_by: string | null;
}

export interface Quote {
  id: string;
  rfq_id: string;
  factory_id: string;
  unit_price: number;
  currency: string;
  moq: number;
  lead_time_days: number;
  notes: string | null;
  valid_until: string | null;
  status: QuoteStatus;
  forwarded_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  rfq_id: string;
  factory_id: string | null;
  sender_id: string;
  sender_role: UserRole;
  channel: MessageChannel;
  body: string;
  created_at: string;
}

export interface Deal {
  id: string;
  rfq_id: string;
  factory_id: string;
  order_value: number;
  currency: string;
  commission_percent: number;
  commission_amount: number;
  status: DealStatus;
  signed_agreement_url: string | null;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  target_keyword: string | null;
  industry_id: string | null;
  status: BlogStatus;
  published_at: string | null;
  author_id: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
