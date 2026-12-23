import { useState } from 'react';
import { IMAGES, type FamilyMember } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';
import { ToggleSwitch } from '../components/ToggleSwitch';

interface FamilyHelpScreenProps {
  members: FamilyMember[];
  autoNotifyFamily: boolean;
  currentVideoTitle: string;
  onAutoNotifyChange: (next: boolean) => void;
  onAddMember: (name: string, phone: string) => void;
  onBack: () => void;
}

export function FamilyHelpScreen({
  members,
  autoNotifyFamily,
  currentVideoTitle,
  onAutoNotifyChange,
  onAddMember,
  onBack,
}: FamilyHelpScreenProps) {
  const [bannerText, setBannerText] = useState('');
  const [callBanner, setCallBanner] = useState<FamilyMember | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [inviteCopied, setInviteCopied] = useState(false);

  const handleNotify = (name: string) => {
    setCallBanner(null);
    const detail = currentVideoTitle
      ? `已經將「${currentVideoTitle}」傳給「${name}」囉！有回覆時會用大字體通知您。`
      : `已經將影片傳給「${name}」囉！有回覆時會用大字體通知您。`;
    setBannerText(detail);
  };

  const handleCall = (member: FamilyMember) => {
    setBannerText('');
    setCallBanner(member);
  };

  const handleCopyInvite = async () => {
    const inviteText = '我已經開始使用「安心查」來辨識假訊息影片，請點選連結和我綁定家人守護喔！';
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteText);
      }
    } catch {
      // ignore clipboard errors
    }
    setInviteCopied(true);
    setTimeout(() => setInviteCopied(false), 2500);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedPhone = newPhone.trim();
    if (!trimmedName || !trimmedPhone) return;
    onAddMember(trimmedName, trimmedPhone);
    setNewName('');
    setNewPhone('');
    setBannerText(`已成功加入協助家人「${trimmedName}」！`);
    setInviteOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col pb-gutter-xl bg-light-surface">
      <PageHeader title="家屬協助" backLabel="返回個人設定" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-md flex items-center gap-gutter-md">
          <SafeImage
            src={IMAGES.mascotHappy}
            alt="小幫手阿安"
            className="w-16 h-16 rounded-full border-2 border-light-outline-variant object-cover shrink-0"
            fallbackIcon="sentiment_satisfied"
            fallbackLabel=""
          />
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            遇到拿不準的影片或電話，按一下就能請家人幫忙看一眼，大家一起守護您！
          </p>
        </section>

        {bannerText && (
          <div
            role="status"
            className="rounded-xl bg-success-container text-on-success-container border-2 border-success p-gutter-md flex items-start gap-gutter-sm"
          >
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-lg text-success shrink-0"
              aria-hidden="true"
            >
              check_circle
            </span>
            <p className="font-body text-body-md flex-1">{bannerText}</p>
            <button
              type="button"
              onClick={() => setBannerText('')}
              aria-label="關閉提示"
              className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {callBanner && (
          <div
            role="status"
            className="rounded-xl bg-warning-container text-on-warning-container border-2 border-warning p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg text-warning shrink-0"
                aria-hidden="true"
              >
                call
              </span>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="font-headline text-title-lg">
                  準備撥打給 {callBanner.name}
                </span>
                <span className="font-mono text-mono-md tabular-nums">
                  {callBanner.phone}
                </span>
              </div>
            </div>
            <div className="flex gap-gutter-sm">
              <a
                href={`tel:${callBanner.phone.replace(/-/g, '')}`}
                className="flex-1 min-h-[48px] rounded-md bg-light-primary text-light-on-primary font-label text-label-md flex items-center justify-center"
              >
                開啟電話撥號
              </a>
              <button
                type="button"
                onClick={() => setCallBanner(null)}
                className="min-h-[48px] px-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface font-label text-label-md"
              >
                先不要
              </button>
            </div>
          </div>
        )}

        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            您的協助家人
          </h2>

          {members.map((member) => {
            const shortName = member.name.split('・').pop() || member.name;
            return (
              <article
                key={member.id}
                className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="flex items-center justify-center w-12 h-12 rounded-full bg-light-surface-container text-light-primary shrink-0">
                      <span
                        className="material-symbols-outlined material-symbols-filled text-headline-md"
                        aria-hidden="true"
                      >
                        {member.icon}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h3 className="font-headline text-title-lg text-light-on-surface truncate">
                        {member.name}
                      </h3>
                      <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {member.phone}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`font-label text-label-md whitespace-nowrap shrink-0 ${
                      member.isPrimary
                        ? 'text-on-success-container'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {member.roleLabel}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => handleNotify(member.name)}
                    className={`w-full min-h-[56px] rounded-md font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      member.isPrimary
                        ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        : 'bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-headline-md shrink-0 ${
                        member.isPrimary ? '' : 'text-light-primary'
                      }`}
                      aria-hidden="true"
                    >
                      send
                    </span>
                    <span>請{shortName}幫忙看這部影片</span>
                  </button>

                  {member.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleCall(member)}
                      className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <span
                        className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        call
                      </span>
                      <span>直接打電話問{shortName}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-error shrink-0"
              aria-hidden="true"
            >
              shield_person
            </span>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-title-lg text-light-on-surface">
                高風險自動通知家人
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                查到紅燈假訊息時提醒家人
              </span>
            </div>
          </div>
          <ToggleSwitch
            checked={autoNotifyFamily}
            onChange={onAutoNotifyChange}
            ariaLabel="高風險自動通知家人"
          />
        </section>

        <button
          type="button"
          onClick={() => setInviteOpen((prev) => !prev)}
          aria-expanded={inviteOpen}
          className="w-full min-h-[60px] rounded-md bg-light-surface-container-low border-2 border-light-primary text-light-primary font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-headline-md shrink-0"
            aria-hidden="true"
          >
            person_add
          </span>
          <span className="whitespace-nowrap">邀請更多家人加入協助</span>
        </button>

        {inviteOpen && (
          <div className="rounded-xl bg-light-surface-container p-gutter-lg border-2 border-light-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-title-lg text-light-on-surface">
                如何邀請家人？
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                請家人打開手機掃描您的專屬邀請碼，或在 LINE 點選您傳送的邀請連結即可完成綁定。
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyInvite}
              className="w-full min-h-[52px] rounded-md bg-light-surface-container-lowest border-2 border-light-primary text-light-primary font-label text-label-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                {inviteCopied ? 'check' : 'content_copy'}
              </span>
              <span>{inviteCopied ? '已複製邀請文字' : '複製 LINE 邀請文字'}</span>
            </button>

            <hr className="border-light-outline-variant" />

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-gutter-sm">
              <h4 className="font-headline text-label-lg text-light-on-surface">
                或是直接新增聯絡人
              </h4>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="例如：孫子・小傑"
                className="w-full min-h-[52px] px-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="例如：0933-112-233"
                className="w-full min-h-[52px] px-gutter-md rounded-md bg-light-surface-container-lowest border-2 border-light-outline text-light-on-surface font-mono text-mono-md focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <button
                type="submit"
                className="w-full min-h-[52px] rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-150"
              >
                儲存這位家人
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
