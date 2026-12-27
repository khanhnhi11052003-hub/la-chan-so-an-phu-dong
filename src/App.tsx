import { useEffect, useMemo, useState } from 'react';
import type { FontScale, MainTab } from './types';
import {
  getAlerts,
  getChecklistSigns,
  getHotlines,
  getSkills,
} from './services/dataService';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HeroBanner } from './components/HeroBanner';
import { QuickSolutionBox } from './components/QuickSolutionBox';
import { AlertsTab } from './components/AlertsTab';
import { Check30sTab } from './components/Check30sTab';
import { SkillsTab } from './components/SkillsTab';
import { CommunityTab } from './components/CommunityTab';
import { SosButton } from './components/SosButton';
import { SosSheet } from './components/SosSheet';
import { QrShareModal } from './components/QrShareModal';
import { GeminiVoiceModal } from './components/GeminiVoiceModal';
import { Footer } from './components/Footer';
import { hasGeminiApiKey } from './services/speechService';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const FONT_SCALE_STORAGE_KEY = 'lachanso_font_scale';

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('alerts');
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    const saved = localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (saved === 'large' || saved === 'xlarge' || saved === 'normal') {
      return saved;
    }
    return 'normal';
  });
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [hasAiVoice, setHasAiVoice] = useState(() => hasGeminiApiKey());
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const alerts = useMemo(() => getAlerts(), []);
  const checklistSigns = useMemo(() => getChecklistSigns(), []);
  const skills = useMemo(() => getSkills(), []);
  const hotlines = useMemo(() => getHotlines(), []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('scale-normal', 'scale-large', 'scale-xlarge');
    root.classList.add(`scale-${fontScale}`);
    localStorage.setItem(FONT_SCALE_STORAGE_KEY, fontScale);
  }, [fontScale]);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoToScanner = () => {
    setActiveTab('check30s');
    setTimeout(() => {
      const el = document.getElementById('scanner-heading');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        onOpenQr={() => setIsQrOpen(true)}
        onOpenVoice={() => setIsVoiceOpen(true)}
        hasAiVoice={hasAiVoice}
        isOffline={isOffline}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 pt-4 sm:px-6 sm:pt-6">
        {activeTab === 'alerts' && (
          <>
            <HeroBanner
              onGoToAlerts={() => handleTabChange('alerts')}
              onGoToCheck={() => handleTabChange('check30s')}
              onGoToScanner={handleGoToScanner}
              onOpenSos={() => setIsSosOpen(true)}
            />
            <QuickSolutionBox
              alerts={alerts}
              skills={skills}
              onOpenSos={() => setIsSosOpen(true)}
              onGoToCheck={() => handleTabChange('check30s')}
            />
            <AlertsTab alerts={alerts} />
          </>
        )}
        {activeTab === 'check30s' && (
          <Check30sTab
            signs={checklistSigns}
            onOpenSos={() => setIsSosOpen(true)}
          />
        )}
        {activeTab === 'skills' && <SkillsTab skills={skills} />}
        {activeTab === 'community' && <CommunityTab />}
      </main>

      <Footer
        canInstallPwa={Boolean(installPrompt)}
        onInstallPwa={handleInstallPwa}
      />

      <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      <SosButton onClick={() => setIsSosOpen(true)} />

      {isSosOpen && (
        <SosSheet hotlines={hotlines} onClose={() => setIsSosOpen(false)} />
      )}
      {isQrOpen && <QrShareModal onClose={() => setIsQrOpen(false)} />}
      {isVoiceOpen && (
        <GeminiVoiceModal
          onClose={() => setIsVoiceOpen(false)}
          onStatusChange={() => setHasAiVoice(hasGeminiApiKey())}
        />
      )}
    </div>
  );
}

export default App;
