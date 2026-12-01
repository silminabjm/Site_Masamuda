export type PageId =
  | 'beranda'
  | 'profil'
  | 'visi-misi'
  | 'kepala-madrasah'
  | 'guru'
  | 'akademik'
  | 'kesiswaan'
  | 'prestasi'
  | 'berita'
  | 'galeri'
  | 'pmbm'
  | 'layanan'
  | 'kontak'
  | 'admin';

export type StaffRole =
  | 'super_admin'
  | 'admin'
  | 'kepala_madrasah'
  | 'operator'
  | 'editor_berita'
  | 'panitia_pmbm';

export const ROLE_LABELS: Record<StaffRole, string> = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  kepala_madrasah: 'Kepala Madrasah',
  operator: 'Operator Madrasah',
  editor_berita: 'Editor Berita',
  panitia_pmbm: 'Panitia PMBM',
};

export interface OrgNode {
  role: string;
  name: string;
  level: 'pimpinan' | 'struktural' | 'wali_kelas' | 'organisasi';
  note?: string;
}

export interface SiteSettings {
  schoolName: string;
  brandName: string;
  tagline: string;
  motto: string;
  academicYear: string;
  studentCount: number;
  teacherCount: number;
  staffCount: number;
  classCount: number;
  achievementCount: number;
  foundedYear: number;
  classVIIBoys: number;
  classVIIGirls: number;
  classVIIIBoys: number;
  classVIIIGirls: number;
  classIXBoys: number;
  classIXGirls: number;
  principalName: string;
  principalTitle: string;
  principalNbm: string;
  principalPhotoUrl: string;
  principalWelcome: string;
  principalQuote: string;
  visionOfficial: string;
  visionProfile: string;
  missions: string[];
  goals: string[];
  orgStructure: OrgNode[];
  pmbmOpen: boolean;
  pmbmSchedule: string;
  whatsappNumber: string;
  email: string;
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
}

export interface Teacher {
  id: string;
  name: string;
  position: string;
  subjects: string;
  education: string;
  status: 'GTY' | 'GTTY' | 'KTY' | 'PNS';
  tmt: string;
  graduationYear: string;
  photoUrl: string;
  category: 'Pimpinan' | 'Guru Agama' | 'Guru Umum' | 'Tenaga Kependidikan';
  orderIndex: number;
  isActive: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  authorName: string;
  authorId?: string;
  tags: string[];
  published: boolean;
  publishedDate: string;
}

export interface Achievement {
  id: string;
  title: string;
  recipient: string;
  category: string;
  level: string;
  rank: string;
  year: string;
  description: string;
  photoUrl: string;
  isPublic?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
  videoUrl?: string;
  caption: string;
  eventDate: string;
  isPublic?: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: string;
  description: string;
  fileUrl: string;
  fileType: string;
  academicYear: string;
  isPublic: boolean;
}

export interface AgendaItem {
  id: string;
  title: string;
  category: string;
  dateStart: string;
  dateEnd?: string;
  location: string;
  description: string;
  isPublic?: boolean;
}

export type PmbmStatusValue = 'pending' | 'verified' | 'accepted' | 'rejected';

export interface PmbmRegistration {
  id: string;
  registrationCode: string;
  fullName: string;
  nisn: string;
  birthPlaceDate: string;
  gender: 'Laki-laki' | 'Perempuan';
  previousSchool: string;
  address: string;
  parentName: string;
  whatsapp: string;
  track: 'Reguler' | 'Prestasi' | 'Tahfidz' | 'Afirmasi / KIP';
  documentSummary: string;
  status: PmbmStatusValue;
  academicYear: string;
  notes?: string;
  createdAt?: unknown;
}

export interface PmbmPublicStatus {
  registrationCode: string;
  applicantInitials: string;
  track: string;
  status: PmbmStatusValue;
  academicYear: string;
}

export interface StudentRecord {
  id: string;
  fullName: string;
  nisn: string;
  classLevel: 'VII' | 'VIII' | 'IX' | 'Alumni';
  gender: 'L' | 'P';
  academicYear: string;
  status: 'Aktif' | 'Lulus' | 'Pindah';
  notes?: string;
}

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  category: 'Informasi Umum' | 'PMBM' | 'Kritik & Saran' | 'Pengaduan & Aspirasi' | 'Kerjasama';
  subject: string;
  message: string;
  status: 'unread' | 'replied' | 'archived';
  createdAt?: unknown;
}

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
}
