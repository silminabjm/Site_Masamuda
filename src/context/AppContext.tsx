import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_AGENDA,
  INITIAL_DOCUMENTS,
  INITIAL_GALLERY,
  INITIAL_NEWS,
  INITIAL_TEACHERS,
} from '../data/initialData';
import type {
  Achievement,
  AgendaItem,
  DocumentItem,
  GalleryItem,
  NewsArticle,
  PageId,
  SiteSettings,
  StaffRole,
  Teacher,
} from '../types';

const BOOTSTRAP_ADMIN_EMAIL = 'amangimoel@gmail.com';

interface AppContextValue {
  currentPage: PageId;
  activeNewsId: string | null;
  navigate: (page: PageId, newsId?: string | null) => void;
  isDark: boolean;
  toggleDark: () => void;
  user: User | null;
  authReady: boolean;
  staffRole: StaffRole | null;
  isStaff: boolean;
  settings: SiteSettings;
  teachers: Teacher[];
  news: NewsArticle[];
  achievements: Achievement[];
  gallery: GalleryItem[];
  documents: DocumentItem[];
  agenda: AgendaItem[];
  dbSeeded: boolean;
  seeding: boolean;
  seedOfficialData: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function parsePageFromUrl(): { page: PageId; newsId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('page') as PageId | null;
  const newsId = params.get('berita');
  const validPages: PageId[] = [
    'beranda',
    'profil',
    'visi-misi',
    'kepala-madrasah',
    'guru',
    'akademik',
    'kesiswaan',
    'prestasi',
    'berita',
    'galeri',
    'pmbm',
    'layanan',
    'kontak',
    'admin',
  ];
  return {
    page: raw && validPages.includes(raw) ? raw : 'beranda',
    newsId: newsId || null,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialRoute = parsePageFromUrl();
  const [currentPage, setCurrentPage] = useState<PageId>(initialRoute.page);
  const [activeNewsId, setActiveNewsId] = useState<string | null>(initialRoute.newsId);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('masamuda_theme') === 'dark';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [agenda, setAgenda] = useState<AgendaItem[]>(INITIAL_AGENDA);
  const [dbSeeded, setDbSeeded] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('masamuda_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleDark = useCallback(() => setIsDark((prev) => !prev), []);

  const navigate = useCallback((page: PageId, newsId: string | null = null) => {
    setCurrentPage(page);
    setActiveNewsId(newsId);
    const url = new URL(window.location.href);
    url.searchParams.set('page', page);
    if (newsId) {
      url.searchParams.set('berita', newsId);
    } else {
      url.searchParams.delete('berita');
    }
    if (page !== 'pmbm') {
      url.searchParams.delete('tab');
    }
    window.history.pushState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePageFromUrl();
      setCurrentPage(parsed.page);
      setActiveNewsId(parsed.newsId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Auth & RBAC Role Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setStaffRole(null);
        setAuthReady(true);
        return;
      }

      try {
        if (firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL && firebaseUser.emailVerified) {
          setStaffRole('super_admin');
        } else {
          const staffSnap = await getDoc(doc(db, 'staffUsers', firebaseUser.uid));
          if (staffSnap.exists() && staffSnap.data().active === true) {
            setStaffRole(staffSnap.data().role as StaffRole);
          } else {
            setStaffRole(null);
          }
        }
      } catch (err) {
        console.warn('Staff role lookup warning:', err);
        if (firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL && firebaseUser.emailVerified) {
          setStaffRole('super_admin');
        } else {
          setStaffRole(null);
        }
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // Public Firestore Listeners (read-only public collections)
  useEffect(() => {
    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) });
          setDbSeeded(true);
        }
      },
      (error) => {
        console.warn('SiteSettings listener fallback:', error.message);
      }
    );

    const unsubTeachers = onSnapshot(
      query(collection(db, 'teachers'), where('isActive', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Teacher, 'id'>) }))
            .sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));
          setTeachers(list);
        }
      },
      (error) => {
        console.warn('Teachers listener fallback:', error.message);
      }
    );

    const unsubNews = onSnapshot(
      query(collection(db, 'news'), where('published', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) }))
            .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
          setNews(list);
        }
      },
      (error) => {
        console.warn('News listener fallback:', error.message);
      }
    );

    const unsubAchievements = onSnapshot(
      query(collection(db, 'achievements'), where('isPublic', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Achievement, 'id'>) }))
            .sort((a, b) => b.year.localeCompare(a.year));
          setAchievements(list);
        }
      },
      (error) => {
        console.warn('Achievements listener fallback:', error.message);
      }
    );

    const unsubGallery = onSnapshot(
      query(collection(db, 'gallery'), where('isPublic', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
            .sort((a, b) => b.eventDate.localeCompare(a.eventDate));
          setGallery(list);
        }
      },
      (error) => {
        console.warn('Gallery listener fallback:', error.message);
      }
    );

    const unsubDocs = onSnapshot(
      query(collection(db, 'documents'), where('isPublic', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentItem, 'id'>) }));
          setDocuments(list);
        }
      },
      (error) => {
        console.warn('Documents listener fallback:', error.message);
      }
    );

    const unsubAgenda = onSnapshot(
      query(collection(db, 'agenda'), where('isPublic', '==', true)),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AgendaItem, 'id'>) }))
            .sort((a, b) => a.dateStart.localeCompare(b.dateStart));
          setAgenda(list);
        }
      },
      (error) => {
        console.warn('Agenda listener fallback:', error.message);
      }
    );

    return () => {
      unsubSettings();
      unsubTeachers();
      unsubNews();
      unsubAchievements();
      unsubGallery();
      unsubDocs();
      unsubAgenda();
    };
  }, []);

  const seedOfficialData = useCallback(async () => {
    if (!user || !staffRole) return;
    setSeeding(true);
    let currentStep = 'siteSettings/main';
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });

      currentStep = 'seed/list-existing';
      const [
        existingTeachersSnap,
        existingNewsSnap,
        existingAchSnap,
        existingGalSnap,
        existingDocsSnap,
        existingAgendaSnap,
      ] = await Promise.all([
        getDocs(collection(db, 'teachers')),
        getDocs(collection(db, 'news')),
        getDocs(collection(db, 'achievements')),
        getDocs(collection(db, 'gallery')),
        getDocs(collection(db, 'documents')),
        getDocs(collection(db, 'agenda')),
      ]);

      const existingTeachers = new Set(existingTeachersSnap.docs.map((d) => d.id));
      const existingNews = new Set(existingNewsSnap.docs.map((d) => d.id));
      const existingAch = new Set(existingAchSnap.docs.map((d) => d.id));
      const existingGal = new Set(existingGalSnap.docs.map((d) => d.id));
      const existingDocs = new Set(existingDocsSnap.docs.map((d) => d.id));
      const existingAgenda = new Set(existingAgendaSnap.docs.map((d) => d.id));

      currentStep = 'seed/batch-commit';
      const pendingWrites: Array<{ ref: ReturnType<typeof doc>; data: Record<string, unknown> }> = [];

      for (const t of INITIAL_TEACHERS) {
        if (existingTeachers.has(t.id)) continue;
        const { id, ...rest } = t;
        pendingWrites.push({
          ref: doc(db, 'teachers', id),
          data: {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }

      for (const n of INITIAL_NEWS) {
        if (existingNews.has(n.id)) continue;
        const { id, ...rest } = n;
        pendingWrites.push({
          ref: doc(db, 'news', id),
          data: {
            ...rest,
            authorId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
        });
      }

      for (const a of INITIAL_ACHIEVEMENTS) {
        if (existingAch.has(a.id)) continue;
        const { id, ...rest } = a;
        pendingWrites.push({
          ref: doc(db, 'achievements', id),
          data: {
            ...rest,
            isPublic: true,
            createdAt: serverTimestamp(),
          },
        });
      }

      for (const g of INITIAL_GALLERY) {
        if (existingGal.has(g.id)) continue;
        const { id, ...rest } = g;
        pendingWrites.push({
          ref: doc(db, 'gallery', id),
          data: {
            ...rest,
            isPublic: true,
            createdAt: serverTimestamp(),
          },
        });
      }

      for (const d of INITIAL_DOCUMENTS) {
        if (existingDocs.has(d.id)) continue;
        const { id, ...rest } = d;
        pendingWrites.push({
          ref: doc(db, 'documents', id),
          data: {
            ...rest,
            createdAt: serverTimestamp(),
          },
        });
      }

      for (const ag of INITIAL_AGENDA) {
        if (existingAgenda.has(ag.id)) continue;
        const { id, ...rest } = ag;
        pendingWrites.push({
          ref: doc(db, 'agenda', id),
          data: {
            ...rest,
            isPublic: true,
            createdAt: serverTimestamp(),
          },
        });
      }

      const BATCH_SIZE = 8;
      for (let i = 0; i < pendingWrites.length; i += BATCH_SIZE) {
        const chunk = pendingWrites.slice(i, i + BATCH_SIZE);
        const batch = writeBatch(db);
        for (const item of chunk) {
          batch.set(item.ref, item.data);
        }
        await batch.commit();
      }
      setDbSeeded(true);
      showToast('Seluruh data resmi MTSS Muhammadiyah 2 Banjarmasin berhasil disinkronkan ke Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, currentStep);
    } finally {
      setSeeding(false);
    }
  }, [user, staffRole, showToast]);

  return (
    <AppContext.Provider
      value={{
        currentPage,
        activeNewsId,
        navigate,
        isDark,
        toggleDark,
        user,
        authReady,
        staffRole,
        isStaff: staffRole !== null,
        settings,
        teachers,
        news,
        achievements,
        gallery,
        documents,
        agenda,
        dbSeeded,
        seeding,
        seedOfficialData,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
