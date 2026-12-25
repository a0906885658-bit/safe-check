/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  DEFAULT_FAMILY,
  DEFAULT_HISTORY,
  POINTS_REWARDS,
  STATUS_SUMMARY,
  formatCurrentTimeLabel,
  type FamilyMember,
  type FontSizeOption,
  type HistoryItem,
  type PointLogItem,
  type ScreenId,
  type SeniorVerification,
  type UserRole,
  type VerifyStatus,
} from './data/anxinData';
import { BottomNav } from './components/BottomNav';
import { CoverScreen } from './screens/CoverScreen';
import { RoleSelectScreen } from './screens/RoleSelectScreen';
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
  userRole: 'anxin_user_role',
  seniorVerified: 'anxin_senior_verified_v1',
  points: 'anxin_senior_points_v1',
  pointLogs: 'anxin_senior_point_logs_v1',
  lastCheckIn: 'anxin_senior_last_checkin_date',
  guideRewarded: 'anxin_senior_guide_rewarded',
};

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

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

  const [userRole, setUserRole] = useState<UserRole | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.userRole);
      if (saved === 'senior' || saved === 'general' || saved === 'family') {
        return saved;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [seniorVerified, setSeniorVerified] = useState<SeniorVerification | null>(
    () => readStoredJson<SeniorVerification | null>(STORAGE_KEYS.seniorVerified, null)
  );

  const [points, setPoints] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.points);
      const num = raw ? Number(raw) : 0;
      return Number.isFinite(num) && num >= 0 ? num : 0;
    } catch {
      return 0;
    }
  });

  const [pointLogs, setPointLogs] = useState<PointLogItem[]>(() =>
    readStoredJson<PointLogItem[]>(STORAGE_KEYS.pointLogs, [])
  );

  const [pointsToast, setPointsToast] = useState('');

  const isSeniorPointsEligible =
    userRole === 'senior' && seniorVerified !== null;

  const awardPoints = (
    amount: number,
    label: string,
    forceSeniorEligible = false
  ) => {
    if (!forceSeniorEligible && !isSeniorPointsEligible) {
      return;
    }
    setPoints((prev) => prev + amount);
    setPointLogs((prev) =>
      [
        {
          id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label,
          amount,
          time: formatCurrentTimeLabel(),
        },
        ...prev,
      ].slice(0, 20)
    );
    setPointsToast(`${label}！長者專屬 +${amount} 點`);
  };

  useEffect(() => {
    try {
      if (seniorVerified) {
        localStorage.setItem(
          STORAGE_KEYS.seniorVerified,
          JSON.stringify(seniorVerified)
        );
      }
    } catch {
      // ignore
    }
  }, [seniorVerified]);

  useEffect(() => {
    if (!pointsToast) return;
    const t = window.setTimeout(() => setPointsToast(''), 2800);
    return () => window.clearTimeout(t);
  }, [pointsToast]);

  useEffect(() => {
    try {
      if (userRole) {
        localStorage.setItem(STORAGE_KEYS.userRole, userRole);
      }
    } catch {
      // ignore
    }
  }, [userRole]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.points, String(points));
    } catch {
      // ignore
    }
  }, [points]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.pointLogs, JSON.stringify(pointLogs));
    } catch {
      // ignore
    }
  }, [pointLogs]);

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

  const navigateTo = (next: ScreenId, allowSeniorCheckIn = false) => {
    stopSpeaking();
    setPreviousScreen(screen);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    if (next === 'home' && (allowSeniorCheckIn || isSeniorPointsEligible)) {
      try {
        const today = getTodayKey();
        if (localStorage.getItem(STORAGE_KEYS.lastCheckIn) !== today) {
          localStorage.setItem(STORAGE_KEYS.lastCheckIn, today);
          awardPoints(POINTS_REWARDS.dailyCheckIn, '每日安心簽到', true);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleSelectSeniorVerified = (verification: SeniorVerification) => {
    setSeniorVerified(verification);
    setUserRole('senior');
    setFontSize('xlarge');
    setAutoRead(true);
    setShareWarning(true);
    navigateTo('home', true);
  };

  const handleSelectRole = (role: 'general' | 'family') => {
    setUserRole(role);
    if (role === 'general') {
      setFontSize('standard');
      setAutoRead(false);
      navigateTo('home');
      return;
    }
    navigateTo('family-help');
  };

  const handleGuideComplete = () => {
    if (!isSeniorPointsEligible) return;
    try {
      if (localStorage.getItem(STORAGE_KEYS.guideRewarded) !== 'true') {
        localStorage.setItem(STORAGE_KEYS.guideRewarded, 'true');
        awardPoints(POINTS_REWARDS.guideComplete, '完成操作圖解');
      }
    } catch {
      // ignore
    }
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
    awardPoints(POINTS_REWARDS.verify, '完成查證任務');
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
        {screen === 'cover' && (
          <CoverScreen
            onNavigate={navigateTo}
            onGuideComplete={handleGuideComplete}
          />
        )}

        {screen === 'role-select' && (
          <RoleSelectScreen
            currentRole={userRole}
            seniorVerified={seniorVerified}
            onSelectSeniorVerified={handleSelectSeniorVerified}
            onSelectRole={handleSelectRole}
            onBack={() => navigateTo('cover')}
          />
        )}

        {screen === 'home' && (
          <HomeScreen
            userRole={userRole}
            seniorVerified={seniorVerified !== null}
            points={points}
            pointLogs={pointLogs}
            onNavigate={navigateTo}
            onGuideComplete={handleGuideComplete}
          />
        )}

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
            onVerified={() =>
              awardPoints(POINTS_REWARDS.verify, '完成語音查證')
            }
            onViewFullResult={handleViewResult}
          />
        )}

        {screen === 'scam-academy' && (
          <ScamAcademyScreen
            onBack={() => navigateTo('home')}
            onQuizCorrect={() =>
              awardPoints(POINTS_REWARDS.quizCorrect, '防詐測驗答對')
            }
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            userRole={userRole}
            seniorVerified={seniorVerified}
            points={points}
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

        {pointsToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-[380px] w-[calc(100%-32px)] rounded-full bg-warning text-on-warning px-gutter-md py-gutter-sm shadow-lg flex items-center justify-center gap-gutter-xs font-label text-label-md"
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-title-lg shrink-0"
              aria-hidden="true"
            >
              stars
            </span>
            <span className="truncate">{pointsToast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
