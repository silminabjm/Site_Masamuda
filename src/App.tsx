import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { VisionMissionPage } from './pages/VisionMissionPage';
import { PrincipalPage } from './pages/PrincipalPage';
import { TeachersPage } from './pages/TeachersPage';
import { AcademicPage } from './pages/AcademicPage';
import { StudentAffairsPage } from './pages/StudentAffairsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { NewsPage } from './pages/NewsPage';
import { GalleryPage } from './pages/GalleryPage';
import { PmbmPage } from './pages/PmbmPage';
import { DigitalServicesPage } from './pages/DigitalServicesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const PageRouter: React.FC = () => {
  const { currentPage } = useApp();

  switch (currentPage) {
    case 'beranda':
      return <HomePage />;
    case 'profil':
      return <ProfilePage />;
    case 'visi-misi':
      return <VisionMissionPage />;
    case 'kepala-madrasah':
      return <PrincipalPage />;
    case 'guru':
      return <TeachersPage />;
    case 'akademik':
      return <AcademicPage />;
    case 'kesiswaan':
      return <StudentAffairsPage />;
    case 'prestasi':
      return <AchievementsPage />;
    case 'berita':
      return <NewsPage />;
    case 'galeri':
      return <GalleryPage />;
    case 'pmbm':
      return <PmbmPage />;
    case 'layanan':
      return <DigitalServicesPage />;
    case 'kontak':
      return <ContactPage />;
    case 'admin':
      return <AdminDashboardPage />;
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Layout>
          <PageRouter />
        </Layout>
      </AppProvider>
    </ErrorBoundary>
  );
}
