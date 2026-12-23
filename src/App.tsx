import { Component, useState, type ReactNode } from 'react';
import { Eye, LayoutDashboard, Pencil } from 'lucide-react';
import { ChallengesAndDemoSection } from './components/ChallengesAndDemoSection';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { FooterAndMobileBar } from './components/FooterAndMobileBar';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProgramAndAudienceSection } from './components/ProgramAndAudienceSection';
import { SkillsAndMethodSection } from './components/SkillsAndMethodSection';
import { StoriesAndExperienceSection } from './components/StoriesAndExperienceSection';
import { AdminPanel } from './components/admin/AdminPanel';
import { StudentVideoPortalModal } from './components/admin/StudentVideoPortalModal';
import type { EditableSectionKey } from './components/cms/LiveEditBadge';
import { LiveSectionEditorModal } from './components/cms/LiveSectionEditorModal';
import { TsgStoreProvider, useTsgStore } from './context/TsgStoreContext';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', maxWidth: '38rem', margin: '3rem auto', fontFamily: 'var(--font-sans)' }}>
          <h1 style={{ fontSize: '1.4rem' }}>Something went wrong</h1>
          <p style={{ color: '#475569' }}>{this.state.message}</p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
            }}
          >
            Reload View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { isAdminAuthenticated, isLiveEditMode, setLiveEditMode } = useTsgStore();
  const [viewMode, setViewMode] = useState<'site' | 'admin'>('site');
  const [editingSectionKey, setEditingSectionKey] = useState<EditableSectionKey | null>(null);
  const [studentPortalOpen, setStudentPortalOpen] = useState(false);

  if (viewMode === 'admin') {
    return (
      <AdminPanel
        onExitToSite={(enableLiveEdit) => {
          setLiveEditMode(enableLiveEdit);
          setViewMode('site');
        }}
      />
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        onOpenAdmin={() => setViewMode('admin')}
        onOpenStudentPortal={() => setStudentPortalOpen(true)}
      />

      <main id="main-content">
        <HeroSection onEditSection={setEditingSectionKey} />
        <ChallengesAndDemoSection onEditSection={setEditingSectionKey} />
        <SkillsAndMethodSection onEditSection={setEditingSectionKey} />
        <ProgramAndAudienceSection onEditSection={setEditingSectionKey} />
        <StoriesAndExperienceSection onEditSection={setEditingSectionKey} />
        <FaqAndContactSection onEditSection={setEditingSectionKey} />
      </main>

      <FooterAndMobileBar onEditSection={setEditingSectionKey} />

      {isAdminAuthenticated && (
        <div className="live-edit-bar" role="region" aria-label="Admin live editing controls">
          <button
            type="button"
            className="btn btn--primary"
            style={{ minBlockSize: '2.35rem', padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
            onClick={() => setLiveEditMode(!isLiveEditMode)}
          >
            {isLiveEditMode ? <Eye size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
            <span>{isLiveEditMode ? 'Exit Edit Mode' : 'Edit Live Site'}</span>
          </button>

          <button
            type="button"
            className="btn btn--outline"
            style={{ minBlockSize: '2.35rem', padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
            onClick={() => setViewMode('admin')}
          >
            <LayoutDashboard size={14} aria-hidden="true" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      )}

      <LiveSectionEditorModal
        sectionKey={editingSectionKey}
        onClose={() => setEditingSectionKey(null)}
      />

      <StudentVideoPortalModal
        isOpen={studentPortalOpen}
        onClose={() => setStudentPortalOpen(false)}
      />
    </>
  );
}

export function App() {
  return (
    <AppErrorBoundary>
      <TsgStoreProvider>
        <AppShell />
      </TsgStoreProvider>
    </AppErrorBoundary>
  );
}

export default App;
