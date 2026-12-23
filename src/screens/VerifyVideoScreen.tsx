import { useState } from 'react';
import {
  SAMPLE_VERIFY_ITEMS,
  evaluateVideoInput,
  type ScreenId,
  type VerifyStatus,
} from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';

interface VerifyVideoScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onSubmitVerification: (status: VerifyStatus, title: string) => void;
}

export function VerifyVideoScreen({
  onBack,
  onNavigate,
  onSubmitVerification,
}: VerifyVideoScreenProps) {
  const [urlInput, setUrlInput] = useState('');
  const [selectedTitle, setSelectedTitle] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [pasteNotice, setPasteNotice] = useState('');

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrlInput(text.trim());
          setSelectedTitle('');
          setPasteNotice('已幫您貼上剪貼簿裡的網址囉！');
          return;
        }
      }
    } catch {
      // Fallback below when clipboard access is denied
    }
    setUrlInput('https://youtu.be/example-health-tip');
    setSelectedTitle('');
    setPasteNotice('已先幫您填入示範影片網址，也可以直接點選下方範例。');
  };

  const handlePickSample = (url: string, title: string) => {
    setUrlInput(url);
    setSelectedTitle(title);
    setSelectedFileName('');
    setPasteNotice('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const name = file ? file.name : '示範影片.mp4';
    setSelectedFileName(name);
    setSelectedTitle(`手機檔案「${name}」`);
    setPasteNotice('');
  };

  const handleVerify = () => {
    const result = evaluateVideoInput(urlInput, selectedTitle);
    onSubmitVerification(result.status, result.title);
  };

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <PageHeader title="影片查證" backLabel="返回首頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              info
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              操作很簡單，只要二選一
            </h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            把親友傳來的影片網址貼在下面，或是直接選取手機裡的影片或照片，我們馬上幫您確認！
          </p>
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-sm">
            <span className="font-headline text-title-lg text-light-on-surface flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                link
              </span>
              <span>方法 1：貼上影片網址</span>
            </span>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setSelectedTitle('');
                setPasteNotice('');
              }}
              placeholder="在這裡長按貼上連結"
              aria-describedby="video-url-hint"
              className="w-full min-h-[60px] px-gutter-md py-gutter-sm rounded-md bg-light-surface border-2 border-light-outline text-light-on-surface font-body text-body-lg placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
            <span
              id="video-url-hint"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              支援 LINE、YouTube、臉書傳來的影片
            </span>
          </label>

          <button
            type="button"
            onClick={handlePaste}
            className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              content_paste
            </span>
            <span>幫我一鍵貼上剛才複製的網址</span>
          </button>

          {pasteNotice && (
            <p className="font-body text-body-md text-light-primary">
              {pasteNotice}
            </p>
          )}

          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            <span className="font-body text-body-md text-light-on-surface-variant">
              也可以點選常見測試範例：
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {SAMPLE_VERIFY_ITEMS.map((sample) => (
                <button
                  key={sample.url}
                  type="button"
                  onClick={() => handlePickSample(sample.url, sample.title)}
                  className={`min-h-[44px] px-gutter-md rounded-md font-label text-label-md transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    sample.className
                  } ${
                    urlInput === sample.url
                      ? 'ring-2 ring-light-primary ring-offset-1'
                      : ''
                  }`}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              perm_media
            </span>
            <span>方法 2：從手機選影片或圖片</span>
          </h2>

          <label className="w-full min-h-[120px] rounded-lg bg-light-surface-container-low border-2 border-dashed border-light-primary p-gutter-md flex flex-col items-center justify-center gap-gutter-sm cursor-pointer hover:bg-light-surface-container transition-colors duration-150 focus-within:ring-2 focus-within:ring-light-primary">
            <input
              type="file"
              accept="video/*,image/*"
              className="sr-only"
              onChange={handleFileChange}
            />
            <span
              className="material-symbols-outlined text-display-lg-mobile text-light-primary"
              aria-hidden="true"
            >
              upload_file
            </span>
            <span className="font-label text-label-lg text-light-on-surface text-center break-all">
              {selectedFileName
                ? `已選取檔案：${selectedFileName}`
                : '點這裡選擇手機裡的影片或照片'}
            </span>
          </label>
        </section>

        <button
          type="button"
          onClick={handleVerify}
          className="w-full min-h-[64px] rounded-lg bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined material-symbols-filled text-headline-lg"
            aria-hidden="true"
          >
            search_check
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            開始查證
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('verify-history')}
          className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span
            className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            history
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            查看過去查證紀錄
          </span>
        </button>
      </main>
    </div>
  );
}
