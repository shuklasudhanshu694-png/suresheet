import { Outlet } from 'react-router-dom';

import { Footer } from '@ui/components/layout/Footer';
import { Header } from '@ui/components/layout/Header';
import { Sidebar } from '@ui/components/layout/Sidebar';

import { PrivacyBanner } from './PrivacyBanner';

export function AppShell(): JSX.Element {
  return (
    <div className="app-height flex flex-col bg-gradient-subtle">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main id="main" className="flex flex-1 flex-col overflow-x-hidden">
          <Outlet />
        </main>
      </div>
      <Footer />
      <PrivacyBanner />
    </div>
  );
}
