/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  DEFAULT_FAMILY,
  DEFAULT_HISTORY,
  STATUS_SUMMARY,
  formatCurrentTimeLabel,
  type FamilyMember,
  type FontSizeOption,
  type HistoryItem,
  type ScreenId,
  type VerifyStatus,
} from './data/anxinData';
import { BottomNav } from './components/BottomNav';
import { CoverScreen } from './screens/CoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { VerifyVideoScreen } from './screens/VerifyVideoScreen';
import { VerifyResultScreen } from './screens/VerifyResultScreen';
import { ShareWarningScreen } from './screens/ShareWarningScreen';
import { VoiceAssistantScreen } from './screens/VoiceAssistantScreen';
import { ScamAcademyScreen } from './screens/ScamAcademyScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { FamilyHelpScreen } from './screens/FamilyHelpScreen';
import { VerifyHistoryScreen } from './screens/VerifyHistoryScreen';
import type { VerifyAnalysis } from './utils/aiVerify';
import { stopSpeaking } from './utils/speech';

const STORAGE_KEYS = {
  history: 'anxin_history_v1',
  fontSize: 'anxin_font_size',
  autoRead: 'anxin_auto_read',
  shareWarning: 'anxin_share_warning',
  autoNotifyFamily: 'anxin_auto_notify_family',
  familyMembers: 'anxin_family_members',
};

const BOTTOM_NAV_SCREENS: ScreenId[] = [
  'home',
  'verify-video',
  'scam-academy',
  'settings',
];

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readStoredBoolean(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw === 'true';
  } catch {
    return fallback;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('cover');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');

  const [resultStatus, setResultStatus] = useState<VerifyStatus>('red');
  const [resultTitle, setResultTitle] = useState(
    '「名醫推薦神奇降血糖茶」影片'
  );
  const [resultAnalysis, setResultAnalysis] = useState<VerifyAnalysis | null>(
    null
  );

  const [fontSize, setFontSize] = useState<FontSizeOption>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.fontSize);
      if (saved === 'standard' || saved === 'large' || saved === 'xlarge') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'large';
  });

  const [autoRead, setAutoRead] = useState<boolean>(() =>
    readStoredBoolean(STORAGE_KEYS.autoRead, true)
  );
  const [shareWarning, setShareWarning] = useState<boolean>(() =>
    readStoredBoolean(STORAGE_KEYS.shareWarning, true)
  );
  const [autoNotifyFamily, setAutoNotifyFamily] = useState<boolean>(() =>
    readStoredBoolean(STORAGE_KEYS.autoNotifyFamily, true)
  );

  const [history, setHistory] = useState<HistoryItem[]>(() =>
    readStoredJson<HistoryItem[]>(STORAGE_KEYS.history, DEFAULT_HISTORY)
  );

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() =>
    readStoredJson<FamilyMember[]>(STORAGE_KEYS.familyMembers, DEFAULT_FAMILY)
  );

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove(
      'font-size-standard',
      'font-size-large',
      'font-size-xlarge'
    );
    html.classList.add(`font-size-${fontSize}`);
    try {
      localStorage.setItem(STORAGE_KEYS.fontSize, fontSize);
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.autoRead, String(autoRead));
    } catch {
      // ignore
    }
  }, [autoRead]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.shareWarning, String(shareWarning));
    } catch {
      // ignore
    }
  }, [shareWarning]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.autoNotifyFamily,
        String(autoNotifyFamily)
      );
    } catch {
      // ignore
    }
  }, [autoNotifyFamily]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.familyMembers,
        JSON.stringify(familyMembers)
      );
    } catch {
      // ignore
    }
  }, [familyMembers]);

  const navigateTo = (next: ScreenId) => {
    stopSpeaking();
    setPreviousScreen(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSubmitVerification = (
    status: VerifyStatus,
    title: string,
    analysis?: VerifyAnalysis
  ) => {
    setResultStatus(status);
    setResultTitle(title);
    setResultAnalysis(analysis ?? null);
    const newRecord: HistoryItem = {
      id: `item-${Date.now()}`,
      status,
      title,
      summary: analysis ? analysis.headline : STATUS_SUMMARY[status],
      time: formatCurrentTimeLabel(),
      analysis,
    };
    setHistory((prev) => [newRecord, ...prev].slice(0, 20));
    navigateTo('verify-result');
  };

  const handleViewResult = (
    status: VerifyStatus,
    title: string,
    analysis?: VerifyAnalysis
  ) => {
    setResultStatus(status);
    setResultTitle(title);
    setResultAnalysis(analysis ?? null);
    navigateTo('verify-result');
  };

  const handleAddFamilyMember = (name: string, phone: string) => {
    const newMember: FamilyMember = {
      id: `fam-${Date.now()}`,
      name,
      phone,
      roleLabel: '已綁定',
      icon: 'face',
    };
    setFamilyMembers((prev) => [...prev, newMember]);
  };

  const handleFamilyBack = () => {
    if (
      previousScreen === 'cover' ||
      previousScreen === 'verify-result' ||
      previousScreen === 'settings'
    ) {
      navigateTo(previousScreen);
      return;
    }
    navigateTo('settings');
  };

  const handleHistoryBack = () => {
    if (previousScreen === 'home' || previousScreen === 'verify-video') {
      navigateTo(previousScreen);
      return;
    }
    navigateTo('verify-video');
  };

  const showBottomNav = BOTTOM_NAV_SCREENS.includes(screen);
  const primaryMember =
    familyMembers.find((m) => m.isPrimary) || familyMembers[0] || DEFAULT_FAMILY[0];

  return (
    <div className="min-h-screen w-full flex justify-center bg-[#F4ECD2] max-[440px]:bg-light-surface">
      <div className="w-full max-w-[420px] min-h-screen bg-light-surface text-light-on-surface relative sm:border-x sm:border-light-outline-variant/60">
        {screen === 'cover' && <CoverScreen onNavigate={navigateTo} />}

        {screen === 'home' && <HomeScreen onNavigate={navigateTo} />}

        {screen === 'verify-video' && (
          <VerifyVideoScreen
            onBack={() => navigateTo('home')}
            onNavigate={navigateTo}
            onSubmitVerification={handleSubmitVerification}
          />
        )}

        {screen === 'verify-result' && (
          <VerifyResultScreen
            status={resultStatus}
            title={resultTitle}
            autoRead={autoRead}
            shareWarningEnabled={shareWarning}
            customAnalysis={resultAnalysis}
            backLabel={
              previousScreen === 'voice-assistant'
                ? '返回語音小幫手'
                : previousScreen === 'verify-history'
                  ? '返回查證紀錄'
                  : '返回影片查證'
            }
            onBack={() =>
              navigateTo(
                previousScreen === 'voice-assistant' ||
                  previousScreen === 'verify-history'
                  ? previousScreen
                  : 'verify-video'
              )
            }
            onNavigate={navigateTo}
            onShareClick={() => navigateTo('share-warning')}
          />
        )}

        {screen === 'share-warning' && (
          <ShareWarningScreen status={resultStatus} onNavigate={navigateTo} />
        )}

        {screen === 'voice-assistant' && (
          <VoiceAssistantScreen
            autoRead={autoRead}
            onBack={() => navigateTo('home')}
            onViewFullResult={handleViewResult}
          />
        )}

        {screen === 'scam-academy' && (
          <ScamAcademyScreen onBack={() => navigateTo('home')} />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            fontSize={fontSize}
            autoRead={autoRead}
            shareWarning={shareWarning}
            primaryMember={primaryMember}
            onFontSizeChange={setFontSize}
            onAutoReadChange={setAutoRead}
            onShareWarningChange={setShareWarning}
            onBack={() => navigateTo('home')}
            onNavigate={navigateTo}
          />
        )}

        {screen === 'family-help' && (
          <FamilyHelpScreen
            members={familyMembers}
            autoNotifyFamily={autoNotifyFamily}
            currentVideoTitle={
              previousScreen === 'verify-result' ? resultTitle : ''
            }
            onAutoNotifyChange={setAutoNotifyFamily}
            onAddMember={handleAddFamilyMember}
            onBack={handleFamilyBack}
          />
        )}

        {screen === 'verify-history' && (
          <VerifyHistoryScreen
            history={history}
            onBack={handleHistoryBack}
            onSelectRecord={(item) =>
              handleViewResult(item.status, item.title, item.analysis)
            }
          />
        )}

        {showBottomNav && (
          <BottomNav currentScreen={screen} onNavigate={navigateTo} />
        )}
      </div>
    </div>
  );
}
