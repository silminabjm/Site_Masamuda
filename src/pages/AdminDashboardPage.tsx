import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Users,
  GraduationCap,
  Newspaper,
  Image as ImageIcon,
  Trophy,
  Calendar,
  UserPlus,
  FileText,
  Mail,
  Shield,
  Database,
  LogOut,
  ArrowLeft,
  Plus,
  Pencil,
  X,
  Trash2,
  Check,
  Download,
  RefreshCw,
  Sun,
  Moon,
  Copy,
  ExternalLink,
  Link2,
  Send,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';
import { StudentExcelImport } from '../components/StudentExcelImport';
import { PhotoInputField } from '../components/PhotoInputField';
import {
  ROLE_LABELS,
  type Achievement,
  type ContactMessage,
  type DocumentItem,
  type GalleryItem,
  type NewsArticle,
  type PmbmRegistration,
  type PmbmStatusValue,
  type SiteSettings,
  type StaffRole,
  type StaffUser,
  type StudentRecord,
  type Teacher,
} from '../types';

type AdminTab =
  | 'ringkasan'
  | 'profil-setting'
  | 'guru'
  | 'siswa'
  | 'berita'
  | 'galeri'
  | 'prestasi'
  | 'agenda'
  | 'pmbm'
  | 'dokumen'
  | 'pesan'
  | 'pengguna'
  | 'backup';

const ROLE_MENU_ACCESS: Record<StaffRole, AdminTab[]> = {
  super_admin: [
    'ringkasan',
    'profil-setting',
    'guru',
    'siswa',
    'berita',
    'galeri',
    'prestasi',
    'agenda',
    'pmbm',
    'dokumen',
    'pesan',
    'pengguna',
    'backup',
  ],
  admin: [
    'ringkasan',
    'profil-setting',
    'guru',
    'siswa',
    'berita',
    'galeri',
    'prestasi',
    'agenda',
    'pmbm',
    'dokumen',
    'pesan',
    'backup',
  ],
  kepala_madrasah: [
    'ringkasan',
    'profil-setting',
    'guru',
    'siswa',
    'berita',
    'galeri',
    'prestasi',
    'agenda',
    'pmbm',
    'dokumen',
    'pesan',
    'backup',
  ],
  operator: [
    'ringkasan',
    'guru',
    'siswa',
    'berita',
    'galeri',
    'prestasi',
    'agenda',
    'pmbm',
    'dokumen',
    'pesan',
  ],
  editor_berita: ['ringkasan', 'berita', 'galeri', 'prestasi'],
  panitia_pmbm: ['ringkasan', 'pmbm'],
};

function slugify(str: string): string {
  return (
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 120) || 'artikel-madrasah'
  );
}

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    staffRole,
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
    navigate,
    showToast,
    isDark,
    toggleDark,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('ringkasan');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Staff-only live collections
  const [pmbmList, setPmbmList] = useState<PmbmRegistration[]>([]);
  const [studentList, setStudentList] = useState<StudentRecord[]>([]);
  const [messageList, setMessageList] = useState<ContactMessage[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [allNewsList, setAllNewsList] = useState<NewsArticle[]>(news);

  // Form states: Settings
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [missionsText, setMissionsText] = useState(settings.missions.join('\n'));
  const [goalsText, setGoalsText] = useState(settings.goals.join('\n'));
  const [savingSettings, setSavingSettings] = useState(false);

  // Form states: Teacher
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [newTeacher, setNewTeacher] = useState({
    name: '',
    position: '',
    subjects: '',
    education: '',
    status: 'GTTY' as 'GTY' | 'GTTY' | 'KTY' | 'PNS',
    category: 'Guru Umum' as 'Pimpinan' | 'Guru Agama' | 'Guru Umum' | 'Tenaga Kependidikan',
    tmt: '',
    graduationYear: '',
    photoUrl: '',
  });

  // Form states: Student
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    nisn: '',
    classLevel: 'VII' as 'VII' | 'VIII' | 'IX' | 'Alumni',
    gender: 'L' as 'L' | 'P',
    academicYear: settings.academicYear,
    status: 'Aktif' as 'Aktif' | 'Lulus' | 'Pindah',
    notes: '',
  });
  const [studentSearch, setStudentSearch] = useState('');
  const [studentClassFilter, setStudentClassFilter] = useState<'ALL' | 'VII' | 'VIII' | 'IX' | 'Alumni'>('ALL');

  // Form states: News
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'Berita Madrasah',
    excerpt: '',
    content: '',
    coverUrl: OFFICIAL_ASSETS.campusHero,
    authorName: 'Tim Redaksi MASAMUDA BAJA',
    tagsText: 'Madrasah, Informasi',
    published: true,
    publishedDate: new Date().toISOString().slice(0, 10),
  });

  // Form states: Gallery
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Kegiatan belajar mengajar',
    mediaType: 'photo' as 'photo' | 'video',
    mediaUrl: OFFICIAL_ASSETS.classroom,
    videoUrl: '',
    caption: '',
    eventDate: new Date().toISOString().slice(0, 10),
  });

  // Form states: Achievement
  const [editingAchievementId, setEditingAchievementId] = useState<string | null>(null);
  const [newAchievement, setNewAchievement] = useState({
    title: '',
    recipient: '',
    category: 'Akademik & Olimpiade',
    level: 'Kota Banjarmasin',
    rank: 'Juara I',
    year: '2026',
    description: '',
    photoUrl: OFFICIAL_ASSETS.campusHero,
  });

  // Form states: Agenda
  const [newAgenda, setNewAgenda] = useState({
    title: '',
    category: 'Kalender Akademik',
    dateStart: new Date().toISOString().slice(0, 10),
    dateEnd: '',
    location: 'Kampus MTSS Muhammadiyah 2 Banjarmasin',
    description: '',
  });

  // Form states: Document
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  const [newDocument, setNewDocument] = useState({
    title: '',
    category: 'Formulir PMBM',
    description: '',
    fileUrl: '/?page=pmbm&tab=daftar',
    fileType: 'Form',
    academicYear: '2027/2028',
    isPublic: true,
  });

  // Form states: Staff User RBAC
  const [newStaff, setNewStaff] = useState({
    uid: '',
    email: '',
    displayName: '',
    role: 'operator' as StaffRole,
  });

  // Sync settings draft when live settings update
  useEffect(() => {
    setSettingsDraft(settings);
    setMissionsText(settings.missions.join('\n'));
    setGoalsText(settings.goals.join('\n'));
  }, [settings]);

  useEffect(() => {
    setAllNewsList(news);
  }, [news]);

  const allowedTabs = useMemo(
    () => (staffRole ? ROLE_MENU_ACCESS[staffRole] : []),
    [staffRole]
  );

  // Role-gated private Firestore listeners
  useEffect(() => {
    if (!authReady || !user || !staffRole) return;
    const unsubs: (() => void)[] = [];

    if (allowedTabs.includes('pmbm')) {
      unsubs.push(
        onSnapshot(
          collection(db, 'pmbmRegistrations'),
          (snap) => {
            setPmbmList(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<PmbmRegistration, 'id'>),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'pmbmRegistrations')
        )
      );
    }

    if (allowedTabs.includes('siswa')) {
      unsubs.push(
        onSnapshot(
          collection(db, 'students'),
          (snap) => {
            setStudentList(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<StudentRecord, 'id'>),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'students')
        )
      );
    }

    if (allowedTabs.includes('pesan')) {
      unsubs.push(
        onSnapshot(
          collection(db, 'contactMessages'),
          (snap) => {
            setMessageList(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<ContactMessage, 'id'>),
              }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'contactMessages')
        )
      );
    }

    if (allowedTabs.includes('berita')) {
      unsubs.push(
        onSnapshot(
          collection(db, 'news'),
          (snap) => {
            if (!snap.empty) {
              setAllNewsList(
                snap.docs
                  .map((d) => ({ id: d.id, ...(d.data() as Omit<NewsArticle, 'id'>) }))
                  .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
              );
            }
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'news')
        )
      );
    }

    if (staffRole === 'super_admin') {
      unsubs.push(
        onSnapshot(
          collection(db, 'staffUsers'),
          (snap) => {
            setStaffList(snap.docs.map((d) => d.data() as StaffUser));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'staffUsers')
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, user, staffRole, allowedTabs]);

  const handleLogin = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Gagal masuk dengan akun Google.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    showToast('Anda telah keluar dari Dashboard Administrator.');
  };

  // --- CRUD Handlers ---

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const clampInt = (val: unknown, min: number, max: number, fallback = 0) => {
      const n = Math.floor(Number(val));
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    };

    const schoolName = (settingsDraft.schoolName || '').trim().slice(0, 150);
    const brandName = (settingsDraft.brandName || '').trim().slice(0, 80);
    const principalName = (settingsDraft.principalName || '').trim().slice(0, 120);
    const visionOfficial = (settingsDraft.visionOfficial || '').trim().slice(0, 1200);

    if (schoolName.length < 2 || brandName.length < 2) {
      showToast('Nama madrasah dan branding minimal 2 karakter.');
      return;
    }
    if (principalName.length < 2) {
      showToast('Nama Kepala Madrasah minimal 2 karakter.');
      return;
    }
    if (visionOfficial.length < 5) {
      showToast('Visi Madrasah minimal 5 karakter.');
      return;
    }

    setSavingSettings(true);
    try {
      const missions = missionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15);
      const goals = goalsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 15);

      await setDoc(doc(db, 'siteSettings', 'main'), {
        schoolName,
        brandName,
        tagline: (settingsDraft.tagline || '').trim().slice(0, 240),
        motto: (settingsDraft.motto || '').trim().slice(0, 160),
        academicYear: (settingsDraft.academicYear || '').trim().slice(0, 30),
        studentCount: clampInt(settingsDraft.studentCount, 0, 10000, 0),
        teacherCount: clampInt(settingsDraft.teacherCount, 0, 1000, 0),
        staffCount: clampInt(settingsDraft.staffCount, 0, 500, 0),
        classCount: clampInt(settingsDraft.classCount, 0, 100, 0),
        achievementCount: clampInt(settingsDraft.achievementCount, 0, 5000, 0),
        foundedYear: clampInt(settingsDraft.foundedYear, 1900, 2100, 2001),
        classVIIBoys: clampInt(settingsDraft.classVIIBoys, 0, 500, 0),
        classVIIGirls: clampInt(settingsDraft.classVIIGirls, 0, 500, 0),
        classVIIIBoys: clampInt(settingsDraft.classVIIIBoys, 0, 500, 0),
        classVIIIGirls: clampInt(settingsDraft.classVIIIGirls, 0, 500, 0),
        classIXBoys: clampInt(settingsDraft.classIXBoys, 0, 500, 0),
        classIXGirls: clampInt(settingsDraft.classIXGirls, 0, 500, 0),
        principalName,
        principalTitle: (settingsDraft.principalTitle || '').trim().slice(0, 160),
        principalNbm: (settingsDraft.principalNbm || '').trim().slice(0, 40),
        principalPhotoUrl: (settingsDraft.principalPhotoUrl || '').trim().slice(0, 250000),
        principalWelcome: (settingsDraft.principalWelcome || '').trim().slice(0, 5000),
        principalQuote: (settingsDraft.principalQuote || '').trim().slice(0, 500),
        visionOfficial,
        visionProfile: (settingsDraft.visionProfile || '').trim().slice(0, 1200),
        missions,
        goals,
        orgStructure: (settingsDraft.orgStructure || []).slice(0, 25),
        pmbmOpen: Boolean(settingsDraft.pmbmOpen),
        pmbmSchedule: (settingsDraft.pmbmSchedule || '').trim().slice(0, 300),
        whatsappNumber: (settingsDraft.whatsappNumber || '').trim().slice(0, 30),
        email: (settingsDraft.email || '').trim().slice(0, 120),
        address: (settingsDraft.address || '').trim().slice(0, 400),
        instagramUrl: (settingsDraft.instagramUrl || '').trim().slice(0, 300),
        facebookUrl: (settingsDraft.facebookUrl || '').trim().slice(0, 300),
        tiktokUrl: (settingsDraft.tiktokUrl || '').trim().slice(0, 300),
        youtubeUrl: (settingsDraft.youtubeUrl || '').trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
      showToast('Pengaturan profil, statistik & visi-misi berhasil disimpan ke Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/main');
    } finally {
      setSavingSettings(false);
    }
  };

  const resetTeacherForm = () => {
    setEditingTeacherId(null);
    setNewTeacher({
      name: '',
      position: '',
      subjects: '',
      education: '',
      status: 'GTTY',
      category: 'Guru Umum',
      tmt: '',
      graduationYear: '',
      photoUrl: '',
    });
  };

  const handleStartEditTeacher = (t: Teacher) => {
    setEditingTeacherId(t.id);
    setNewTeacher({
      name: t.name,
      position: t.position,
      subjects: t.subjects,
      education: t.education,
      status: t.status,
      category: t.category,
      tmt: t.tmt || '',
      graduationYear: t.graduationYear || '',
      photoUrl: t.photoUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name.trim()) return;
    const id = editingTeacherId || `guru-${Date.now()}`;
    const ref = doc(db, 'teachers', id);
    const baseData = {
      name: newTeacher.name.trim().slice(0, 120),
      position: newTeacher.position.trim().slice(0, 160),
      subjects: newTeacher.subjects.trim().slice(0, 200),
      education: newTeacher.education.trim().slice(0, 200),
      status: newTeacher.status,
      category: newTeacher.category,
      tmt: newTeacher.tmt.trim().slice(0, 60),
      graduationYear: newTeacher.graduationYear.trim().slice(0, 30),
      photoUrl: newTeacher.photoUrl.trim().slice(0, 250000),
      isActive: true,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingTeacherId) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, baseData);
        } else {
          const existingIdx = teachers.find((t) => t.id === id)?.orderIndex ?? teachers.length + 1;
          await setDoc(ref, {
            ...baseData,
            orderIndex: existingIdx,
            createdAt: serverTimestamp(),
          });
        }
        resetTeacherForm();
        showToast('Perubahan data & foto pendidik berhasil disimpan.');
      } else {
        await setDoc(ref, {
          ...baseData,
          orderIndex: teachers.length + 1,
          createdAt: serverTimestamp(),
        });
        resetTeacherForm();
        showToast('Data pendidik baru berhasil ditambahkan.');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        editingTeacherId ? OperationType.UPDATE : OperationType.CREATE,
        `teachers/${id}`
      );
    }
  };

  const handleDeleteDoc = async (colName: string, docId: string, label: string) => {
    try {
      await deleteDoc(doc(db, colName, docId));
      showToast(`${label} berhasil dihapus.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${colName}/${docId}`);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.fullName.trim() || !newStudent.nisn.trim()) return;
    const id = `siswa-${Date.now()}`;
    try {
      await setDoc(doc(db, 'students', id), {
        fullName: newStudent.fullName.trim().slice(0, 150),
        nisn: newStudent.nisn.trim().slice(0, 20),
        classLevel: newStudent.classLevel,
        gender: newStudent.gender,
        academicYear: newStudent.academicYear.trim().slice(0, 30),
        status: newStudent.status,
        notes: newStudent.notes.trim().slice(0, 400),
        createdAt: serverTimestamp(),
      });
      setNewStudent({
        fullName: '',
        nisn: '',
        classLevel: 'VII',
        gender: 'L',
        academicYear: settings.academicYear,
        status: 'Aktif',
        notes: '',
      });
      showToast('Data siswa berhasil ditambahkan ke registri privat.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `students/${id}`);
    }
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewArticle({
      title: '',
      category: 'Berita Madrasah',
      excerpt: '',
      content: '',
      coverUrl: OFFICIAL_ASSETS.campusHero,
      authorName: 'Tim Redaksi MASAMUDA BAJA',
      tagsText: 'Madrasah, Informasi',
      published: true,
      publishedDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleStartEditNews = (n: NewsArticle) => {
    setEditingNewsId(n.id);
    setNewArticle({
      title: n.title,
      category: n.category,
      excerpt: n.excerpt,
      content: n.content,
      coverUrl: n.coverUrl || '',
      authorName: n.authorName || 'Tim Redaksi MASAMUDA BAJA',
      tagsText: (n.tags || []).join(', '),
      published: n.published,
      publishedDate: n.publishedDate || new Date().toISOString().slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newArticle.title.trim()) return;
    const id = editingNewsId || `news-${Date.now()}`;
    const ref = doc(db, 'news', id);
    const tags = newArticle.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);
    const baseData = {
      title: newArticle.title.trim().slice(0, 200),
      slug: slugify(newArticle.title),
      category: newArticle.category,
      excerpt: newArticle.excerpt.trim().slice(0, 500),
      content: newArticle.content.trim().slice(0, 15000),
      coverUrl: newArticle.coverUrl.trim().slice(0, 250000),
      authorName: newArticle.authorName.trim().slice(0, 120),
      tags,
      published: newArticle.published,
      publishedDate: newArticle.publishedDate,
      updatedAt: serverTimestamp(),
    };
    try {
      if (editingNewsId) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, baseData);
        } else {
          await setDoc(ref, {
            ...baseData,
            authorId: user.uid,
            createdAt: serverTimestamp(),
          });
        }
        resetNewsForm();
        showToast('Perubahan berita & foto sampul berhasil disimpan.');
      } else {
        await setDoc(ref, {
          ...baseData,
          authorId: user.uid,
          createdAt: serverTimestamp(),
        });
        resetNewsForm();
        showToast('Berita berhasil dipublikasikan.');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        editingNewsId ? OperationType.UPDATE : OperationType.CREATE,
        `news/${id}`
      );
    }
  };

  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setNewGallery({
      title: '',
      category: 'Kegiatan belajar mengajar',
      mediaType: 'photo',
      mediaUrl: OFFICIAL_ASSETS.classroom,
      videoUrl: '',
      caption: '',
      eventDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleStartEditGallery = (g: GalleryItem) => {
    setEditingGalleryId(g.id);
    setNewGallery({
      title: g.title,
      category: g.category,
      mediaType: g.mediaType,
      mediaUrl: g.mediaUrl || '',
      videoUrl: g.videoUrl || '',
      caption: g.caption || '',
      eventDate: g.eventDate || new Date().toISOString().slice(0, 10),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGallery.title.trim()) return;
    if (!newGallery.mediaUrl.trim()) {
      showToast('Mohon unggah foto atau isi URL gambar terlebih dahulu.');
      return;
    }
    const id = editingGalleryId || `gal-${Date.now()}`;
    const ref = doc(db, 'gallery', id);
    const baseData = {
      title: newGallery.title.trim().slice(0, 180),
      category: newGallery.category,
      mediaType: newGallery.mediaType,
      mediaUrl: newGallery.mediaUrl.trim().slice(0, 250000),
      videoUrl: newGallery.videoUrl.trim().slice(0, 600),
      caption: newGallery.caption.trim().slice(0, 500),
      eventDate: newGallery.eventDate,
      isPublic: true,
    };
    try {
      if (editingGalleryId) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, baseData);
        } else {
          await setDoc(ref, {
            ...baseData,
            createdAt: serverTimestamp(),
          });
        }
        resetGalleryForm();
        showToast('Perubahan item & foto galeri berhasil disimpan.');
      } else {
        await setDoc(ref, {
          ...baseData,
          createdAt: serverTimestamp(),
        });
        resetGalleryForm();
        showToast('Item galeri baru berhasil ditambahkan.');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        editingGalleryId ? OperationType.UPDATE : OperationType.CREATE,
        `gallery/${id}`
      );
    }
  };

  const resetAchievementForm = () => {
    setEditingAchievementId(null);
    setNewAchievement({
      title: '',
      recipient: '',
      category: 'Akademik & Olimpiade',
      level: 'Kota Banjarmasin',
      rank: 'Juara I',
      year: '2026',
      description: '',
      photoUrl: OFFICIAL_ASSETS.campusHero,
    });
  };

  const handleStartEditAchievement = (a: Achievement) => {
    setEditingAchievementId(a.id);
    setNewAchievement({
      title: a.title,
      recipient: a.recipient,
      category: a.category || 'Akademik & Olimpiade',
      level: a.level,
      rank: a.rank,
      year: a.year,
      description: a.description || '',
      photoUrl: a.photoUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAchievement.title.trim()) return;
    const id = editingAchievementId || `pres-${Date.now()}`;
    const ref = doc(db, 'achievements', id);
    const baseData = {
      title: newAchievement.title.trim().slice(0, 220),
      recipient: newAchievement.recipient.trim().slice(0, 150),
      category: newAchievement.category,
      level: newAchievement.level.trim().slice(0, 80),
      rank: newAchievement.rank.trim().slice(0, 80),
      year: newAchievement.year.trim().slice(0, 20),
      description: newAchievement.description.trim().slice(0, 1000),
      photoUrl: newAchievement.photoUrl.trim().slice(0, 250000),
      isPublic: true,
    };
    try {
      if (editingAchievementId) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, baseData);
        } else {
          await setDoc(ref, {
            ...baseData,
            createdAt: serverTimestamp(),
          });
        }
        resetAchievementForm();
        showToast('Perubahan data & foto prestasi berhasil disimpan.');
      } else {
        await setDoc(ref, {
          ...baseData,
          createdAt: serverTimestamp(),
        });
        resetAchievementForm();
        showToast('Prestasi baru berhasil disimpan.');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        editingAchievementId ? OperationType.UPDATE : OperationType.CREATE,
        `achievements/${id}`
      );
    }
  };

  const handleAddAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgenda.title.trim()) return;
    const id = `ag-${Date.now()}`;
    try {
      await setDoc(doc(db, 'agenda', id), {
        title: newAgenda.title.trim().slice(0, 180),
        category: newAgenda.category,
        dateStart: newAgenda.dateStart,
        dateEnd: newAgenda.dateEnd,
        location: newAgenda.location.trim().slice(0, 150),
        description: newAgenda.description.trim().slice(0, 600),
        isPublic: true,
        createdAt: serverTimestamp(),
      });
      setNewAgenda({
        title: '',
        category: 'Kalender Akademik',
        dateStart: new Date().toISOString().slice(0, 10),
        dateEnd: '',
        location: 'Kampus MTSS Muhammadiyah 2 Banjarmasin',
        description: '',
      });
      showToast('Agenda akademik berhasil ditambahkan.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `agenda/${id}`);
    }
  };

  const buildAbsoluteUrl = (rawUrl: string): string => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return typeof window !== 'undefined' ? window.location.origin : '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  };

  const pmbmFormFullUrl = buildAbsoluteUrl('/?page=pmbm&tab=daftar');
  const pmbmStatusFullUrl = buildAbsoluteUrl('/?page=pmbm&tab=cek-status');

  const handleCopyText = async (text: string, successLabel: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successLabel);
    } catch {
      showToast('Gagal menyalin otomatis. Silakan salin tautan secara manual.');
    }
  };

  const buildWhatsappShareUrl = (title: string, url: string, extraNote?: string) => {
    const lines = [
      `Assalamu'alaikum Warahmatullahi Wabarakatuh.`,
      ``,
      `Berikut tautan resmi *${title}* — ${settings.schoolName} (${settings.brandName}):`,
      url,
    ];
    if (extraNote) {
      lines.push('', extraNote);
    }
    lines.push('', `Terima kasih. Wassalamu'alaikum Warahmatullahi Wabarakatuh.`);
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const resetDocumentForm = () => {
    setEditingDocumentId(null);
    setNewDocument({
      title: '',
      category: 'Formulir PMBM',
      description: '',
      fileUrl: '/?page=pmbm&tab=daftar',
      fileType: 'Form',
      academicYear: '2027/2028',
      isPublic: true,
    });
  };

  const handleStartEditDocument = (d: DocumentItem) => {
    setEditingDocumentId(d.id);
    setNewDocument({
      title: d.title,
      category: d.category,
      description: d.description || '',
      fileUrl: d.fileUrl,
      fileType: d.fileType || 'PDF',
      academicYear: d.academicYear || settings.academicYear,
      isPublic: d.isPublic !== false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFillPmbmFormTemplate = () => {
    setEditingDocumentId(null);
    setNewDocument({
      title: 'Formulir Pendaftaran Murid Baru Online (PMBM) 2027/2028',
      category: 'Formulir PMBM',
      description:
        'Tautan langsung pengisian formulir pendaftaran online calon peserta didik baru TP 2027/2028 (Jalur Reguler, Prestasi, Tahfidz, dan Afirmasi KIP).',
      fileUrl: '/?page=pmbm&tab=daftar',
      fileType: 'Form',
      academicYear: '2027/2028',
      isPublic: true,
    });
    showToast('Template tautan Formulir PMBM 2027/2028 siap disimpan.');
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocument.title.trim() || !newDocument.fileUrl.trim()) return;
    const id = editingDocumentId || `doc-${Date.now()}`;
    const ref = doc(db, 'documents', id);
    const baseData = {
      title: newDocument.title.trim().slice(0, 200),
      category: (newDocument.category.trim() || 'Dokumen Resmi').slice(0, 80),
      description: newDocument.description.trim().slice(0, 500),
      fileUrl: newDocument.fileUrl.trim().slice(0, 600),
      fileType: (newDocument.fileType.trim() || 'PDF').slice(0, 20),
      academicYear: newDocument.academicYear.trim().slice(0, 30),
      isPublic: Boolean(newDocument.isPublic),
    };
    try {
      if (editingDocumentId) {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, baseData);
        } else {
          await setDoc(ref, {
            ...baseData,
            createdAt: serverTimestamp(),
          });
        }
        resetDocumentForm();
        showToast('Perubahan dokumen & tautan berhasil disimpan.');
      } else {
        await setDoc(ref, {
          ...baseData,
          createdAt: serverTimestamp(),
        });
        resetDocumentForm();
        showToast('Dokumen baru berhasil ditambahkan.');
      }
    } catch (error) {
      handleFirestoreError(
        error,
        editingDocumentId ? OperationType.UPDATE : OperationType.CREATE,
        `documents/${id}`
      );
    }
  };

  const handleUpdatePmbmStatus = async (reg: PmbmRegistration, nextStatus: PmbmStatusValue) => {
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'pmbmRegistrations', reg.registrationCode), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'pmbmStatus', reg.registrationCode), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Status pendaftar ${reg.registrationCode} diperbarui menjadi ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `pmbmRegistrations/${reg.registrationCode}`);
    }
  };

  const handleUpdateMessageStatus = async (
    msgId: string,
    status: 'unread' | 'replied' | 'archived'
  ) => {
    try {
      await updateDoc(doc(db, 'contactMessages', msgId), { status });
      showToast('Status pesan diperbarui.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${msgId}`);
    }
  };

  const handleAddStaffUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.uid.trim() || !newStaff.email.trim()) return;
    const uid = newStaff.uid.trim();
    const exists = staffList.some((s) => s.uid === uid);
    try {
      if (exists) {
        await updateDoc(doc(db, 'staffUsers', uid), {
          displayName: newStaff.displayName.trim().slice(0, 120),
          role: newStaff.role,
          active: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'staffUsers', uid), {
          uid,
          email: newStaff.email.trim().slice(0, 150),
          displayName: newStaff.displayName.trim().slice(0, 120),
          role: newStaff.role,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setNewStaff({ uid: '', email: '', displayName: '', role: 'operator' });
      showToast('Pengguna staf & hak akses RBAC berhasil disimpan.');
    } catch (error) {
      handleFirestoreError(
        error,
        exists ? OperationType.UPDATE : OperationType.CREATE,
        `staffUsers/${uid}`
      );
    }
  };

  const handleExportPmbmCsv = () => {
    const headers = [
      'Kode Registrasi',
      'Nama Lengkap',
      'NISN',
      'TTL',
      'JK',
      'Asal Sekolah',
      'Orang Tua',
      'WhatsApp',
      'Jalur',
      'Status',
    ];
    const rows = pmbmList.map((r) => [
      r.registrationCode,
      r.fullName,
      r.nisn,
      r.birthPlaceDate,
      r.gender,
      r.previousSchool,
      r.parentName,
      r.whatsapp,
      r.track,
      r.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PMBM-MASAMUDA-BAJA-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      institution: 'MTSS Muhammadiyah 2 Banjarmasin (MASAMUDA BAJA)',
      siteSettings: settings,
      teachers,
      news: allNewsList,
      achievements,
      gallery,
      documents,
      agenda,
      students: studentList,
      pmbmRegistrations: pmbmList,
      contactMessages: messageList,
      staffUsers: staffList,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-masamuda-baja-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup database JSON berhasil diunduh.');
  };

  // --- Auth Gate Screen ---
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-sm text-slate-500">Memeriksa sesi autentikasi administrator...</p>
      </div>
    );
  }

  if (!user || !staffRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B1120] p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src={OFFICIAL_ASSETS.logo}
              alt="Logo MTSS Muhammadiyah 2 Banjarmasin"
              className="w-12 h-12 object-contain bg-white rounded-md p-1 border border-slate-200"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                Portal CMS Administrator
              </p>
              <h1 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                MASAMUDA BAJA
              </h1>
            </div>
          </div>

          {!user ? (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Masuk menggunakan akun Google resmi yang terdaftar sebagai Super Administrator, Administrator, Kepala Madrasah, Operator, Editor Berita, atau Panitia PMBM.
              </p>
              {authError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900">
                  {authError}
                </div>
              )}
              <button
                type="button"
                disabled={authLoading}
                onClick={handleLogin}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg transition-colors"
              >
                {authLoading ? 'Menghubungkan...' : 'Masuk dengan Akun Google'}
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-sm text-amber-900 dark:text-amber-200 space-y-1.5">
                <p className="font-semibold">Akses Terbatas — Akun Belum Terdaftar sebagai Staf</p>
                <p className="text-xs leading-relaxed">
                  Anda masuk sebagai <strong>{user.email}</strong> (UID: <span className="font-mono">{user.uid}</span>). Hubungi Super Administrator madrasah untuk menambahkan UID Anda ke daftar hak akses RBAC.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg"
              >
                Keluar & Ganti Akun
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="inline-flex items-center gap-1.5 hover:text-[#0B4F9E] dark:hover:text-blue-400 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Website Utama</span>
            </button>
            <span>Proteksi RBAC Firestore</span>
          </div>
        </div>
      </div>
    );
  }

  const allSidebarItems: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'ringkasan', label: 'Ringkasan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profil-setting', label: 'Profil, Statistik & Visi', icon: <Building2 className="w-4 h-4" /> },
    { id: 'guru', label: 'Data Guru & Tendik', icon: <Users className="w-4 h-4" />, count: teachers.length },
    { id: 'siswa', label: 'Data Siswa (Privat)', icon: <GraduationCap className="w-4 h-4" />, count: studentList.length },
    { id: 'berita', label: 'Berita & Pengumuman', icon: <Newspaper className="w-4 h-4" />, count: allNewsList.length },
    { id: 'galeri', label: 'Galeri Foto & Video', icon: <ImageIcon className="w-4 h-4" />, count: gallery.length },
    { id: 'prestasi', label: 'Prestasi Madrasah', icon: <Trophy className="w-4 h-4" />, count: achievements.length },
    { id: 'agenda', label: 'Akademik & Agenda', icon: <Calendar className="w-4 h-4" />, count: agenda.length },
    { id: 'pmbm', label: 'PMBM Online', icon: <UserPlus className="w-4 h-4" />, count: pmbmList.length },
    { id: 'dokumen', label: 'Dokumen & Legalitas', icon: <FileText className="w-4 h-4" />, count: documents.length },
    {
      id: 'pesan',
      label: 'Pesan & Aspirasi',
      icon: <Mail className="w-4 h-4" />,
      count: messageList.filter((m) => m.status === 'unread').length,
    },
    { id: 'pengguna', label: 'Manajemen Pengguna', icon: <Shield className="w-4 h-4" /> },
    { id: 'backup', label: 'Backup Database', icon: <Database className="w-4 h-4" /> },
  ];
  const sidebarItems = allSidebarItems.filter((item) => allowedTabs.includes(item.id));

  const activeLabel = sidebarItems.find((i) => i.id === activeTab)?.label ?? 'Ringkasan';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#0B1120]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <img
            src={OFFICIAL_ASSETS.logo}
            alt="Logo"
            className="w-9 h-9 object-contain bg-white rounded-sm p-0.5"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <p className="font-serif text-sm font-bold text-slate-900 dark:text-white truncate">
              CMS MASAMUDA BAJA
            </p>
            <p className="text-xs text-[#0B4F9E] dark:text-blue-400 font-medium truncate">
              {ROLE_LABELS[staffRole]}
            </p>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-y-auto flex-1">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center justify-between gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeTab === item.id
                  ? 'bg-[#EDF4FC] dark:bg-blue-950/60 text-[#0B4F9E] dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2 hidden lg:block">
          <p className="text-xs text-slate-500 truncate">{user.email}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="flex-1 py-1.5 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-md hover:border-[#0B4F9E]"
            >
              Lihat Web
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 py-1.5 px-2.5 text-xs font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Breadcrumb Bar */}
        <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 truncate">
            <span>Dashboard CMS</span>
            <span>/</span>
            <span className="font-semibold text-slate-900 dark:text-white">{activeLabel}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleDark}
              aria-label="Ubah tema"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('beranda')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg whitespace-nowrap"
            >
              Buka Website Publik
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-8 flex-1 overflow-y-auto space-y-8 max-w-6xl w-full">
          {/* 1. RINGKASAN */}
          {activeTab === 'ringkasan' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Ringkasan Administrator
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Masuk sebagai {user.displayName || user.email} · Hak akses: {ROLE_LABELS[staffRole]}
                  </p>
                </div>
                {(staffRole === 'super_admin' || staffRole === 'admin') && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={() => void seedOfficialData()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg whitespace-nowrap self-start"
                  >
                    <RefreshCw className={`w-4 h-4 ${seeding ? 'animate-spin' : ''}`} />
                    <span>
                      {seeding
                        ? 'Menyinkronkan...'
                        : dbSeeded
                        ? 'Sinkronkan Ulang Data Resmi'
                        : 'Inisialisasi Data Resmi ke Firestore'}
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Peserta Didik', value: settings.studentCount },
                  { label: 'Pendidik Aktif', value: teachers.length },
                  { label: 'Pendaftar PMBM', value: pmbmList.length },
                  { label: 'Berita & Info', value: allNewsList.length },
                  { label: 'Prestasi', value: achievements.length },
                  { label: 'Item Galeri', value: gallery.length },
                  { label: 'Dokumen Resmi', value: documents.length },
                  { label: 'Pesan Masuk', value: messageList.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                  >
                    <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
                    <p className="font-mono text-2xl font-bold text-[#0B4F9E] dark:text-blue-400 mt-1 tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. PROFIL, STATISTIK, VISI-MISI & PENGATURAN */}
          {activeTab === 'profil-setting' && (
            <form onSubmit={handleSaveSettings} className="space-y-8">
              <div className="flex items-center justify-between gap-4">
                <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Profil Madrasah, Statistik Dinamis, Visi Misi & Media Sosial
                </h1>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap"
                >
                  {savingSettings ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Statistik Beranda & Rombongan Belajar
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { key: 'studentCount', label: 'Peserta Didik', min: 0, max: 10000 },
                    { key: 'teacherCount', label: 'Jumlah Guru', min: 0, max: 1000 },
                    { key: 'staffCount', label: 'Tendik', min: 0, max: 500 },
                    { key: 'classCount', label: 'Rombel', min: 0, max: 100 },
                    { key: 'achievementCount', label: 'Prestasi', min: 0, max: 5000 },
                    { key: 'foundedYear', label: 'Thn Berdiri', min: 1900, max: 2100 },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs text-slate-500 mb-1">{field.label}</label>
                      <input
                        type="number"
                        min={field.min}
                        max={field.max}
                        value={settingsDraft[field.key as keyof SiteSettings] as number}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            [field.key]: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  {[
                    { key: 'classVIIBoys', label: 'Kls VII (L)' },
                    { key: 'classVIIGirls', label: 'Kls VII (P)' },
                    { key: 'classVIIIBoys', label: 'Kls VIII (L)' },
                    { key: 'classVIIIGirls', label: 'Kls VIII (P)' },
                    { key: 'classIXBoys', label: 'Kls IX (L)' },
                    { key: 'classIXGirls', label: 'Kls IX (P)' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs text-slate-500 mb-1">{field.label}</label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={settingsDraft[field.key as keyof SiteSettings] as number}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            [field.key]: Number(e.target.value) || 0,
                          })
                        }
                        className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Identitas, Kepala Madrasah & Sambutan
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Tahun Pelajaran Aktif</label>
                    <input
                      type="text"
                      value={settingsDraft.academicYear}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, academicYear: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Nama Kepala Madrasah</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={settingsDraft.principalName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, principalName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <PhotoInputField
                      label="Foto Resmi Kepala Madrasah"
                      value={settingsDraft.principalPhotoUrl}
                      onChange={(nextUrl) =>
                        setSettingsDraft({ ...settingsDraft, principalPhotoUrl: nextUrl })
                      }
                      maxDimension={600}
                      aspectPreview="portrait"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-500 mb-1">Sambutan Kepala Madrasah</label>
                    <textarea
                      rows={5}
                      maxLength={5000}
                      value={settingsDraft.principalWelcome}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, principalWelcome: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Visi, Misi, Motto, PMBM & Tautan Media Sosial
                </h2>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Visi Madrasah</label>
                  <textarea
                    rows={2}
                    required
                    minLength={5}
                    maxLength={1200}
                    value={settingsDraft.visionOfficial}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, visionOfficial: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Misi Madrasah (satu poin per baris)
                  </label>
                  <textarea
                    rows={5}
                    value={missionsText}
                    onChange={(e) => setMissionsText(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Tujuan Madrasah (satu poin per baris)
                  </label>
                  <textarea
                    rows={4}
                    value={goalsText}
                    onChange={(e) => setGoalsText(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Jadwal PMBM</label>
                    <input
                      type="text"
                      value={settingsDraft.pmbmSchedule}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, pmbmSchedule: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-5">
                    <input
                      id="pmbmOpen"
                      type="checkbox"
                      checked={settingsDraft.pmbmOpen}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, pmbmOpen: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0B4F9E]"
                    />
                    <label htmlFor="pmbmOpen" className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      Buka Pendaftaran Online PMBM
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">URL Instagram Resmi</label>
                    <input
                      type="text"
                      value={settingsDraft.instagramUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">URL YouTube Resmi</label>
                    <input
                      type="text"
                      value={settingsDraft.youtubeUrl}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, youtubeUrl: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* 3. DATA GURU */}
          {activeTab === 'guru' && (
            <div className="space-y-8">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Manajemen Guru & Tenaga Kependidikan
              </h1>
              <form
                onSubmit={handleAddTeacher}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingTeacherId ? 'Edit Data & Foto Pendidik' : 'Tambah Pendidik Baru'}
                  </h2>
                  {editingTeacherId && (
                    <button
                      type="button"
                      onClick={resetTeacherForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal Edit</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Nama Lengkap & Gelar *"
                    value={newTeacher.name}
                    onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Jabatan *"
                    value={newTeacher.position}
                    onChange={(e) => setNewTeacher({ ...newTeacher, position: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Mata Pelajaran *"
                    value={newTeacher.subjects}
                    onChange={(e) => setNewTeacher({ ...newTeacher, subjects: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Pendidikan Terakhir *"
                    value={newTeacher.education}
                    onChange={(e) => setNewTeacher({ ...newTeacher, education: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <select
                    value={newTeacher.status}
                    onChange={(e) =>
                      setNewTeacher({
                        ...newTeacher,
                        status: e.target.value as 'GTY' | 'GTTY' | 'KTY' | 'PNS',
                      })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="GTY">GTY</option>
                    <option value="GTTY">GTTY</option>
                    <option value="KTY">KTY</option>
                    <option value="PNS">PNS</option>
                  </select>
                  <select
                    value={newTeacher.category}
                    onChange={(e) =>
                      setNewTeacher({
                        ...newTeacher,
                        category: e.target.value as
                          | 'Pimpinan'
                          | 'Guru Agama'
                          | 'Guru Umum'
                          | 'Tenaga Kependidikan',
                      })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="Pimpinan">Pimpinan</option>
                    <option value="Guru Agama">Guru Agama</option>
                    <option value="Guru Umum">Guru Umum</option>
                    <option value="Tenaga Kependidikan">Tenaga Kependidikan</option>
                  </select>
                  <input
                    placeholder="TMT (Misal: 18 Juli 2024)"
                    value={newTeacher.tmt}
                    onChange={(e) => setNewTeacher({ ...newTeacher, tmt: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    placeholder="Tahun Lulus (Opsional)"
                    value={newTeacher.graduationYear}
                    onChange={(e) =>
                      setNewTeacher({ ...newTeacher, graduationYear: e.target.value })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <PhotoInputField
                  label="Foto Resmi Pendidik (Opsional)"
                  value={newTeacher.photoUrl}
                  onChange={(nextUrl) => setNewTeacher({ ...newTeacher, photoUrl: nextUrl })}
                  maxDimension={520}
                  aspectPreview="portrait"
                />
                <div className="flex items-center justify-end gap-2">
                  {editingTeacherId && (
                    <button
                      type="button"
                      onClick={resetTeacherForm}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    {editingTeacherId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{editingTeacherId ? 'Simpan Perubahan Pendidik' : 'Tambah Pendidik'}</span>
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                      <th className="py-3 px-4">Pendidik</th>
                      <th className="py-3 px-4">Jabatan</th>
                      <th className="py-3 px-4">Mapel</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {teachers.map((t) => (
                      <tr key={t.id}>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            {t.photoUrl ? (
                              <img
                                src={t.photoUrl}
                                alt={t.name}
                                className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-semibold text-slate-500 shrink-0">
                                {t.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <span className="font-semibold">{t.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{t.position}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{t.subjects}</td>
                        <td className="py-3 px-4 font-mono text-xs">{t.status}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleStartEditTeacher(t)}
                            className="p-1.5 text-[#0B4F9E] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md mr-1"
                            aria-label={`Edit ${t.name}`}
                            title="Edit data & ganti foto"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteDoc('teachers', t.id, t.name)}
                            className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md"
                            aria-label={`Hapus ${t.name}`}
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. DATA SISWA (PRIVAT) */}
          {activeTab === 'siswa' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Registri Data Peserta Didik (Khusus Staf Berwenang)
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Data di bawah ini bersifat privat dan tidak pernah dipublikasikan pada halaman publik. Anda dapat mengimpor data secara kolektif menggunakan file Excel atau menambahkan satu per satu.
                </p>
              </div>

              {/* Collective Excel Import & Export */}
              <StudentExcelImport
                existingStudents={studentList}
                defaultAcademicYear={settings.academicYear}
                onSuccess={(importedCount, skippedCount) => {
                  showToast(
                    skippedCount > 0
                      ? `${importedCount} data siswa berhasil diimpor dari Excel (${skippedCount} baris dilewati).`
                      : `${importedCount} data siswa berhasil diimpor secara kolektif ke Firestore.`
                  );
                }}
              />

              {/* Single Manual Student Entry */}
              <form
                onSubmit={handleAddStudent}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Tambah Data Siswa Manual (Satuan)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Nama Lengkap Siswa *"
                    value={newStudent.fullName}
                    onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="NISN *"
                    value={newStudent.nisn}
                    onChange={(e) => setNewStudent({ ...newStudent, nisn: e.target.value })}
                    className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <select
                    value={newStudent.classLevel}
                    onChange={(e) =>
                      setNewStudent({
                        ...newStudent,
                        classLevel: e.target.value as 'VII' | 'VIII' | 'IX' | 'Alumni',
                      })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="VII">Kelas VII</option>
                    <option value="VIII">Kelas VIII</option>
                    <option value="IX">Kelas IX</option>
                    <option value="Alumni">Alumni</option>
                  </select>
                  <select
                    value={newStudent.gender}
                    onChange={(e) =>
                      setNewStudent({ ...newStudent, gender: e.target.value as 'L' | 'P' })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                  <input
                    placeholder="Catatan (Opsional: PIP/KIP, Prestasi)"
                    value={newStudent.notes}
                    onChange={(e) => setNewStudent({ ...newStudent, notes: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Simpan Data Siswa</span>
                  </button>
                </div>
              </form>

              {/* Filter & Student Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <input
                    type="search"
                    placeholder="Cari nama siswa atau NISN..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg w-full sm:max-w-xs"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['ALL', 'VII', 'VIII', 'IX', 'Alumni'] as const).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setStudentClassFilter(cls)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          studentClassFilter === cls
                            ? 'bg-[#0B4F9E] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {cls === 'ALL' ? `Semua (${studentList.length})` : `Kelas ${cls}`}
                      </button>
                    ))}
                  </div>
                </div>

                {studentList.length === 0 ? (
                  <p className="p-8 text-center text-sm text-slate-500">
                    Belum ada data siswa tersimpan di registri Firestore. Impor secara kolektif melalui Excel atau tambahkan secara manual di atas.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                          <th className="py-3 px-4">Nama Siswa</th>
                          <th className="py-3 px-4">NISN</th>
                          <th className="py-3 px-4">Kelas</th>
                          <th className="py-3 px-4">L/P</th>
                          <th className="py-3 px-4">TP</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Catatan</th>
                          <th className="py-3 px-4 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {studentList
                          .filter((s) => {
                            if (studentClassFilter !== 'ALL' && s.classLevel !== studentClassFilter) {
                              return false;
                            }
                            if (studentSearch.trim()) {
                              const q = studentSearch.toLowerCase();
                              return (
                                s.fullName.toLowerCase().includes(q) ||
                                s.nisn.toLowerCase().includes(q)
                              );
                            }
                            return true;
                          })
                          .map((s) => (
                            <tr key={s.id}>
                              <td className="py-3 px-4 font-semibold">{s.fullName}</td>
                              <td className="py-3 px-4 font-mono text-xs">{s.nisn}</td>
                              <td className="py-3 px-4">{s.classLevel}</td>
                              <td className="py-3 px-4 font-mono">{s.gender}</td>
                              <td className="py-3 px-4 font-mono text-xs text-slate-500">
                                {s.academicYear}
                              </td>
                              <td className="py-3 px-4 text-xs">{s.status}</td>
                              <td className="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">
                                {s.notes || '—'}
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteDoc('students', s.id, s.fullName)}
                                  className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md"
                                  aria-label={`Hapus ${s.fullName}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. BERITA & PENGUMUMAN */}
          {activeTab === 'berita' && (
            <div className="space-y-8">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Publikasi Berita & Pengumuman
              </h1>
              <form
                onSubmit={handleAddNews}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingNewsId ? 'Edit Berita & Foto Sampul' : 'Tulis Berita / Informasi Baru'}
                  </h2>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal Edit</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Judul Berita / Pengumuman *"
                    value={newArticle.title}
                    onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <select
                    value={newArticle.category}
                    onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    {[
                      'Berita Madrasah',
                      'Pengumuman',
                      'Informasi Akademik',
                      'Kegiatan Keagamaan',
                      'Kegiatan IPM',
                      'Prestasi',
                      'Informasi Guru',
                      'Informasi Siswa',
                      'Informasi PMBM',
                      'Artikel Pendidikan',
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={newArticle.publishedDate}
                    onChange={(e) =>
                      setNewArticle({ ...newArticle, publishedDate: e.target.value })
                    }
                    className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    placeholder="Penulis / Redaksi"
                    value={newArticle.authorName}
                    onChange={(e) => setNewArticle({ ...newArticle, authorName: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    placeholder="Tag (pisahkan koma)"
                    value={newArticle.tagsText}
                    onChange={(e) => setNewArticle({ ...newArticle, tagsText: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <PhotoInputField
                  label="Foto Sampul Berita / Informasi"
                  value={newArticle.coverUrl}
                  onChange={(nextUrl) => setNewArticle({ ...newArticle, coverUrl: nextUrl })}
                  maxDimension={960}
                  aspectPreview="landscape"
                />
                <input
                  required
                  placeholder="Ringkasan singkat (Excerpt) *"
                  value={newArticle.excerpt}
                  onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <textarea
                  required
                  rows={5}
                  placeholder="Isi berita lengkap (pisahkan paragraf dengan baris kosong) *"
                  value={newArticle.content}
                  onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={newArticle.published}
                      onChange={(e) =>
                        setNewArticle({ ...newArticle, published: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#0B4F9E]"
                    />
                    <span>Terbitkan langsung ke halaman publik</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {editingNewsId && (
                      <button
                        type="button"
                        onClick={resetNewsForm}
                        className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                      >
                        Batal
                      </button>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                    >
                      {editingNewsId ? 'Simpan Perubahan Berita' : 'Publikasikan Berita'}
                    </button>
                  </div>
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {allNewsList.map((n) => (
                  <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {n.coverUrl ? (
                        <img
                          src={n.coverUrl}
                          alt={n.title}
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {n.category} · <span className="font-mono">{n.publishedDate}</span> ·{' '}
                          {n.published ? 'Terbit' : 'Draf'}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                          {n.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditNews(n)}
                        className="p-1.5 text-[#0B4F9E] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md"
                        aria-label={`Edit ${n.title}`}
                        title="Edit berita & ganti foto"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDoc('news', n.id, n.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md"
                        aria-label={`Hapus ${n.title}`}
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. GALERI */}
          {activeTab === 'galeri' && (
            <div className="space-y-8">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Manajemen Galeri Foto & Video
              </h1>
              <form
                onSubmit={handleAddGallery}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingGalleryId ? 'Edit Item & Ganti Foto Galeri' : 'Tambah Dokumentasi Galeri'}
                  </h2>
                  {editingGalleryId && (
                    <button
                      type="button"
                      onClick={resetGalleryForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal Edit</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Judul Dokumentasi *"
                    value={newGallery.title}
                    onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <select
                    value={newGallery.category}
                    onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    {[
                      'Kegiatan belajar mengajar',
                      'Upacara dan peringatan nasional',
                      'Kegiatan Muhammadiyah',
                      'Kegiatan keagamaan',
                      'Fortasi/MATAMUDA',
                      'Kegiatan IPM',
                      'PMBM',
                      'Wisuda dan pelepasan siswa',
                      'Kegiatan sosial',
                      'Prestasi siswa',
                      'Dokumentasi guru',
                    ].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newGallery.mediaType}
                    onChange={(e) =>
                      setNewGallery({
                        ...newGallery,
                        mediaType: e.target.value as 'photo' | 'video',
                      })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    <option value="photo">Foto</option>
                    <option value="video">Video (YouTube)</option>
                  </select>
                  <input
                    type="date"
                    value={newGallery.eventDate}
                    onChange={(e) => setNewGallery({ ...newGallery, eventDate: e.target.value })}
                    className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <div className="sm:col-span-2">
                    <PhotoInputField
                      label={newGallery.mediaType === 'video' ? 'Thumbnail Video' : 'Foto Dokumentasi'}
                      value={newGallery.mediaUrl}
                      onChange={(nextUrl) => setNewGallery({ ...newGallery, mediaUrl: nextUrl })}
                      required
                      maxDimension={960}
                      aspectPreview="landscape"
                    />
                  </div>
                  {newGallery.mediaType === 'video' && (
                    <input
                      placeholder="URL Video YouTube (khusus tipe Video)"
                      value={newGallery.videoUrl}
                      onChange={(e) => setNewGallery({ ...newGallery, videoUrl: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  )}
                  <input
                    placeholder="Keterangan singkat"
                    value={newGallery.caption}
                    onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  {editingGalleryId && (
                    <button
                      type="button"
                      onClick={resetGalleryForm}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    {editingGalleryId ? 'Simpan Perubahan Galeri' : 'Tambah ke Galeri'}
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {gallery.map((g) => (
                  <div key={g.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {g.mediaUrl ? (
                        <img
                          src={g.mediaUrl}
                          alt={g.title}
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <ImageIcon className="w-4 h-4 text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {g.category} · {g.mediaType} · <span className="font-mono">{g.eventDate}</span>
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {g.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditGallery(g)}
                        className="p-1.5 text-[#0B4F9E] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md"
                        aria-label={`Edit ${g.title}`}
                        title="Edit item & ganti foto"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDoc('gallery', g.id, g.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md"
                        aria-label={`Hapus ${g.title}`}
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. PRESTASI */}
          {activeTab === 'prestasi' && (
            <div className="space-y-8">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Manajemen Prestasi Madrasah
              </h1>
              <form
                onSubmit={handleAddAchievement}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingAchievementId ? 'Edit Prestasi & Foto Dokumentasi' : 'Tambah Prestasi Baru'}
                  </h2>
                  {editingAchievementId && (
                    <button
                      type="button"
                      onClick={resetAchievementForm}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal Edit</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Nama Lomba / Penghargaan *"
                    value={newAchievement.title}
                    onChange={(e) => setNewAchievement({ ...newAchievement, title: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Tahun (misal: 2026) *"
                    value={newAchievement.year}
                    onChange={(e) => setNewAchievement({ ...newAchievement, year: e.target.value })}
                    className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Nama Siswa / Guru / Tim *"
                    value={newAchievement.recipient}
                    onChange={(e) =>
                      setNewAchievement({ ...newAchievement, recipient: e.target.value })
                    }
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Peringkat (misal: Juara I) *"
                    value={newAchievement.rank}
                    onChange={(e) => setNewAchievement({ ...newAchievement, rank: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Tingkat (Kota / Provinsi / Nasional) *"
                    value={newAchievement.level}
                    onChange={(e) => setNewAchievement({ ...newAchievement, level: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    placeholder="Deskripsi singkat"
                    value={newAchievement.description}
                    onChange={(e) =>
                      setNewAchievement({ ...newAchievement, description: e.target.value })
                    }
                    className="sm:col-span-2 lg:col-span-3 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>
                <PhotoInputField
                  label="Foto Dokumentasi / Piala / Sertifikat"
                  value={newAchievement.photoUrl}
                  onChange={(nextUrl) =>
                    setNewAchievement({ ...newAchievement, photoUrl: nextUrl })
                  }
                  maxDimension={960}
                  aspectPreview="landscape"
                />
                <div className="flex items-center justify-end gap-2">
                  {editingAchievementId && (
                    <button
                      type="button"
                      onClick={resetAchievementForm}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    {editingAchievementId ? 'Simpan Perubahan Prestasi' : 'Simpan Prestasi'}
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {achievements.map((a) => (
                  <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      {a.photoUrl ? (
                        <img
                          src={a.photoUrl}
                          alt={a.title}
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                          <Trophy className="w-4 h-4 text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          {a.rank} · {a.level} · <span className="font-mono">{a.year}</span>
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {a.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditAchievement(a)}
                        className="p-1.5 text-[#0B4F9E] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md"
                        aria-label={`Edit ${a.title}`}
                        title="Edit prestasi & ganti foto"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDoc('achievements', a.id, a.title)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md"
                        aria-label={`Hapus ${a.title}`}
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. AGENDA */}
          {activeTab === 'agenda' && (
            <div className="space-y-8">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Manajemen Kalender Akademik & Agenda
              </h1>
              <form
                onSubmit={handleAddAgenda}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  required
                  placeholder="Nama Kegiatan / Agenda *"
                  value={newAgenda.title}
                  onChange={(e) => setNewAgenda({ ...newAgenda, title: e.target.value })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  required
                  placeholder="Kategori (Jadwal Asesmen / Kegiatan Keagamaan)"
                  value={newAgenda.category}
                  onChange={(e) => setNewAgenda({ ...newAgenda, category: e.target.value })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  type="date"
                  required
                  value={newAgenda.dateStart}
                  onChange={(e) => setNewAgenda({ ...newAgenda, dateStart: e.target.value })}
                  className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  required
                  placeholder="Lokasi *"
                  value={newAgenda.location}
                  onChange={(e) => setNewAgenda({ ...newAgenda, location: e.target.value })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  placeholder="Deskripsi singkat"
                  value={newAgenda.description}
                  onChange={(e) => setNewAgenda({ ...newAgenda, description: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                >
                  Tambah Agenda
                </button>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {agenda.map((ag) => (
                  <div key={ag.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono text-[#0B4F9E] dark:text-blue-400">
                        {ag.dateStart} · {ag.category}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{ag.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteDoc('agenda', ag.id, ag.title)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. PMBM ONLINE */}
          {activeTab === 'pmbm' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                    Dashboard Panitia PMBM Online
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Verifikasi dan penetapan status pendaftar otomatis tersinkron ke layanan Cek Status Publik.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportPmbmCsv}
                  disabled={pmbmList.length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#157347] hover:bg-[#115e3a] disabled:opacity-40 rounded-lg self-start"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor Data CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {pmbmList.length === 0 ? (
                  <p className="p-10 text-center text-sm text-slate-500">
                    Belum ada pendaftar PMBM online yang masuk. Formulir pendaftar di halaman PMBM akan tampil di sini secara real-time.
                  </p>
                ) : (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Calon Siswa</th>
                        <th className="py-3 px-4">Asal Sekolah</th>
                        <th className="py-3 px-4">Jalur</th>
                        <th className="py-3 px-4">WhatsApp</th>
                        <th className="py-3 px-4">Status Seleksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {pmbmList.map((reg) => (
                        <tr key={reg.id}>
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400">
                            {reg.registrationCode}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {reg.fullName}
                            </p>
                            <p className="text-xs text-slate-500 font-mono">NISN: {reg.nisn}</p>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">
                            {reg.previousSchool}
                          </td>
                          <td className="py-3 px-4 text-xs">{reg.track}</td>
                          <td className="py-3 px-4 font-mono text-xs">{reg.whatsapp}</td>
                          <td className="py-3 px-4">
                            <select
                              value={reg.status}
                              onChange={(e) =>
                                void handleUpdatePmbmStatus(
                                  reg,
                                  e.target.value as PmbmStatusValue
                                )
                              }
                              className="px-2.5 py-1.5 text-xs font-semibold bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                            >
                              <option value="pending">Menunggu Verifikasi</option>
                              <option value="verified">Terverifikasi</option>
                              <option value="accepted">Diterima</option>
                              <option value="rejected">Belum Diterima</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* 10. DOKUMEN */}
          {activeTab === 'dokumen' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Manajemen Dokumen, PDF &amp; Tautan Formulir PMBM
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Kelola arsip dokumen resmi, tautan Google Workspace, serta salin atau kirim langsung link Formulir PMBM 2027/2028 ke calon orang tua/siswa.
                </p>
              </div>

              {/* Kartu Tautan Cepat Pengiriman Formulir PMBM 2027/2028 */}
              <div className="p-6 rounded-xl bg-[#EDF4FC] dark:bg-blue-950/30 border border-[#0B4F9E]/25 dark:border-blue-800/60 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Tautan Resmi Formulir PMBM 2027/2028</span>
                    </p>
                    <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                      Kirim Link Formulir Pendaftaran Murid Baru Online
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Tautan ini membuka langsung tab <strong>Formulir Pendaftaran Online PMBM 2027/2028</strong> sehingga pendaftar dapat langsung mengisi data tanpa mencari menu.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillPmbmFormTemplate}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B4F9E] dark:text-blue-300 bg-white dark:bg-slate-900 border border-[#0B4F9E]/30 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg whitespace-nowrap self-start shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Isi ke Form Dokumen</span>
                  </button>
                </div>

                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                  <input
                    type="text"
                    readOnly
                    value={pmbmFormFullUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="URL Langsung Formulir PMBM 2027/2028"
                    className="flex-1 px-3.5 py-2.5 text-xs font-mono bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          pmbmFormFullUrl,
                          'Link Formulir PMBM 2027/2028 berhasil disalin ke clipboard.'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Link</span>
                    </button>
                    <a
                      href={buildWhatsappShareUrl(
                        'Formulir Pendaftaran Murid Baru Online (PMBM) TP 2027/2028',
                        pmbmFormFullUrl,
                        `Cek status pendaftaran dapat dilakukan melalui tautan: ${pmbmStatusFullUrl}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#157347] hover:bg-[#115e3a] rounded-lg whitespace-nowrap"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim via WhatsApp</span>
                    </a>
                    <a
                      href="/?page=pmbm&tab=daftar"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Buka Formulir</span>
                    </a>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAddDocument}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {editingDocumentId ? 'Edit Dokumen / Tautan' : 'Tambah Dokumen atau Tautan Formulir Baru'}
                  </p>
                  {editingDocumentId && (
                    <button
                      type="button"
                      onClick={resetDocumentForm}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Batal Edit</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Judul Dokumen / Formulir *"
                    value={newDocument.title}
                    onChange={(e) => setNewDocument({ ...newDocument, title: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Kategori (Formulir PMBM / Akreditasi / Kurikulum)"
                    value={newDocument.category}
                    onChange={(e) => setNewDocument({ ...newDocument, category: e.target.value })}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <input
                    required
                    placeholder="URL File PDF / Formulir PMBM / Google Form *"
                    value={newDocument.fileUrl}
                    onChange={(e) => setNewDocument({ ...newDocument, fileUrl: e.target.value })}
                    className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Tipe (Form / PDF / Sheet)"
                      value={newDocument.fileType}
                      onChange={(e) => setNewDocument({ ...newDocument, fileType: e.target.value })}
                      className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                    <input
                      placeholder="Tahun Pelajaran (2027/2028)"
                      value={newDocument.academicYear}
                      onChange={(e) => setNewDocument({ ...newDocument, academicYear: e.target.value })}
                      className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                    />
                  </div>
                  <input
                    placeholder="Deskripsi singkat"
                    value={newDocument.description}
                    onChange={(e) => setNewDocument({ ...newDocument, description: e.target.value })}
                    className="sm:col-span-2 px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  {editingDocumentId && (
                    <button
                      type="button"
                      onClick={resetDocumentForm}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    {editingDocumentId ? 'Simpan Perubahan Dokumen' : 'Simpan Dokumen'}
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {documents.map((d) => {
                  const fullDocUrl = buildAbsoluteUrl(d.fileUrl);
                  return (
                    <div
                      key={d.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs text-slate-500">
                          {d.category} · {d.fileType}
                          {d.academicYear ? ` · TP ${d.academicYear}` : ''}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {d.title}
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 truncate">
                          {fullDocUrl}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            void handleCopyText(fullDocUrl, `Link "${d.title}" berhasil disalin.`)
                          }
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          aria-label={`Salin link ${d.title}`}
                          title="Salin link dokumen"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <a
                          href={buildWhatsappShareUrl(d.title, fullDocUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-[#157347] dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-md"
                          aria-label={`Kirim ${d.title} via WhatsApp`}
                          title="Kirim link via WhatsApp"
                        >
                          <Send className="w-4 h-4" />
                        </a>
                        <a
                          href={d.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
                          aria-label={`Buka ${d.title}`}
                          title="Buka tautan"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleStartEditDocument(d)}
                          className="p-1.5 text-[#0B4F9E] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-md"
                          aria-label={`Edit ${d.title}`}
                          title="Edit dokumen & tautan"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteDoc('documents', d.id, d.title)}
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-md"
                          aria-label={`Hapus ${d.title}`}
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 11. PESAN MASUK */}
          {activeTab === 'pesan' && (
            <div className="space-y-6">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Kotak Masuk Pesan, Kritik, Saran & Aspirasi
              </h1>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {messageList.length === 0 ? (
                  <p className="p-10 text-center text-sm text-slate-500">
                    Belum ada pesan masuk dari pengunjung website.
                  </p>
                ) : (
                  messageList.map((m) => (
                    <div key={m.id} className="p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-slate-500">
                          <strong className="text-slate-900 dark:text-white">{m.senderName}</strong> ·{' '}
                          {m.senderEmail} {m.senderPhone ? `· ${m.senderPhone}` : ''} · {m.category}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleUpdateMessageStatus(m.id, 'replied')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-md border ${
                              m.status === 'replied'
                                ? 'border-[#157347] text-[#157347]'
                                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>{m.status === 'replied' ? 'Sudah Ditindaklanjuti' : 'Tandai Selesai'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteDoc('contactMessages', m.id, m.subject)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.subject}</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {m.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 12. MANAJEMEN PENGGUNA RBAC */}
          {activeTab === 'pengguna' && staffRole === 'super_admin' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Manajemen Pengguna & Hak Akses (RBAC)
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Tetapkan kewenangan Super Administrator, Administrator, Kepala Madrasah, Operator, Editor Berita, atau Panitia PMBM.
                </p>
              </div>

              <form
                onSubmit={handleAddStaffUser}
                className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <input
                  required
                  placeholder="Firebase Auth UID Staf *"
                  value={newStaff.uid}
                  onChange={(e) => setNewStaff({ ...newStaff, uid: e.target.value })}
                  className="px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Google Staf *"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <input
                  required
                  placeholder="Nama Lengkap Staf *"
                  value={newStaff.displayName}
                  onChange={(e) => setNewStaff({ ...newStaff, displayName: e.target.value })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                />
                <select
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value as StaffRole })}
                  className="px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg"
                >
                  {(Object.keys(ROLE_LABELS) as StaffRole[]).map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                >
                  Tambahkan / Perbarui Hak Akses Staf
                </button>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                {staffList.map((st) => (
                  <div key={st.uid} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {st.displayName} ·{' '}
                        <span className="text-[#0B4F9E] dark:text-blue-400">
                          {ROLE_LABELS[st.role]}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 font-mono">
                        {st.email} · UID: {st.uid}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteDoc('staffUsers', st.uid, st.displayName)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 13. BACKUP DATABASE */}
          {activeTab === 'backup' && (
            <div className="p-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5 max-w-2xl">
              <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Backup Database Madrasah (JSON)
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Unduh salinan lengkap data profil lembaga, daftar pendidik, berita, prestasi, galeri, dokumen, agenda, data siswa, pendaftar PMBM, dan pesan masuk dalam format JSON terstruktur sebagai arsip keamanan berkala.
              </p>
              <button
                type="button"
                onClick={handleBackupJson}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Backup Database (.json)</span>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
