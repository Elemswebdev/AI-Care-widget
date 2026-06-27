export type KnowledgeCategory =
  | 'care_home'
  | 'service'
  | 'faq'
  | 'contact'
  | 'care_type'
  | 'general';

export interface Address {
  street: string;
  city: string;
  postcode: string;
  fullAddress: string;
}

export interface ContactDetails {
  generalEmail: string;
  generalPhone?: string;
  privacyEmail?: string;
  bookingInfo: string;
}

export interface CareHomeContact {
  manager: string;
  phone: string;
  email: string;
}

export interface CareHome {
  id: string;
  name: string;
  slug: string;
  beds: number;
  location: string;
  address: Address;
  description: string;
  contact: CareHomeContact;
  careProvided: string[];
  facilities: string[];
  roomInfo: string;
  website?: string;
  sourceUrl: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  sourceUrl: string;
}

export interface CareType {
  id: string;
  name: string;
  description: string;
  availableAt: string[];
  sourceUrl: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  sourceUrl: string;
}

export interface Organization {
  name: string;
  tagline: string;
  description: string;
  foundedBy: string;
  establishedYears: number;
  staffCount: number;
  residentCount: number;
  regions: string[];
  differentiators: string[];
  sourceUrl: string;
}

export interface KnowledgeSection {
  id: string;
  category: KnowledgeCategory;
  title: string;
  content: string;
  keywords: string[];
  sourceUrl: string;
}

export interface PrimeCareKnowledgeBase {
  metadata: {
    sourceUrl: string;
    lastCrawledAt: string;
    version: string;
    crawledPages: string[];
  };
  organization: Organization;
  contact: ContactDetails;
  addresses: Address[];
  careHomes: CareHome[];
  services: Service[];
  careTypes: CareType[];
  faqs: FAQ[];
  sections: KnowledgeSection[];
}

export interface RetrievedContext {
  section: KnowledgeSection;
  score: number;
  matchedKeywords: string[];
}

export interface RetrieveContextOptions {
  limit?: number;
  minScore?: number;
  categories?: KnowledgeCategory[];
}

export interface RetrieveContextResult {
  query: string;
  contexts: RetrievedContext[];
  strategy: 'keyword' | 'vector';
}
