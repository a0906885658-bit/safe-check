import { useEffect, useRef, useState } from 'react';
import type { ScreenId, VerifyStatus } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { analyzeContent, type VerifyAnalysis } from '../utils/aiVerify';
import {
  extractVideoFramesForAi,
  prepareImageForAi,
} from '../utils/mediaPrep';
import { unlockAudioPlayback } from '../utils/speech';

interface VerifyVideoScreenProps {
  onBack: () => void;
  onNavigate: (screen: ScreenId) => void;
  onSubmitVerification: (
    status: VerifyStatus,
    title: string,
    analysis: VerifyAnalysis
  ) => void;
}

export function VerifyVideoScreen({
  onBack,
  onNavigate,
  onSubmitVerification,
}: VerifyVideoScreenProps) {
  const [urlInput, setUrlInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [pasteNotice, setPasteNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingHint, setAnalyzingHint] = useState('');
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setSelectedFileName('');
    setPreviewUrl('');
    setErrorMessage('');
  };

  const handlePaste = async () => {
    setErrorMessage('');
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          setUrlInput(text.trim());
          setPasteNotice('已幫您貼上剪貼簿裡的內容囉！');
          return;
        }
      }
    } catch {
      // Clipboard access denied; show friendly manual paste guidance
    }
    setPasteNotice('請直接點一下上面的輸入框，長按並選擇「貼上」就可以囉！');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so picking the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    setErrorMessage('');
    setPasteNotice('');
    setSelectedFile(file);
    setSelectedFileName(file.name);

    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl('');
    }
  };

  const handleVerify = async () => {
    if (analyzing) return;

    const trimmedInput = urlInput.trim();
    if (!selectedFile && !trimmedInput) {
      setErrorMessage('請先貼上網址／訊息內容，或是選擇手機裡的截圖、照片或影片喔！');
      return;
    }

    // Unlock audio inside click gesture so Safari can auto-play AI voice on the result screen
    unlockAudioPlayback();
    setErrorMessage('');
    setPasteNotice('');
    setAnalyzing(true);

    try {
      if (selectedFile) {
        const isImage = selectedFile.type.startsWith('image/');
        const isVideo = selectedFile.type.startsWith('video/');

        if (isImage) {
          setAnalyzingHint('阿安正在仔細閱讀您上傳的截圖內容⋯⋯');
          const prepared = await prepareImageForAi(selectedFile);
          const displayTitle = `截圖／照片「${selectedFile.name}」`;
          const analysis = await analyzeContent({
            mode: 'image',
            text: trimmedInput || undefined,
            fileName: selectedFile.name,
            images: [prepared],
            displayTitle,
          });
          if (!mountedRef.current) return;
          onSubmitVerification(analysis.status, analysis.title, analysis);
          return;
        }

        if (isVideo) {
          setAnalyzingHint('阿安正在擷取影片畫面並仔細分析中⋯⋯');
          const frames = await extractVideoFramesForAi(selectedFile, 3);
          const displayTitle = `手機影片「${selectedFile.name}」`;
          const analysis = await analyzeContent({
            mode: 'video',
            text:
              trimmedInput ||
              (frames.length === 0
                ? '（瀏覽器暫時無法從這個影片格式擷取畫面，請提醒使用者也可以截圖上傳關鍵畫面）'
                : undefined),
            fileName: selectedFile.name,
            images: frames,
            displayTitle,
          });
          if (!mountedRef.current) return;
          onSubmitVerification(analysis.status, analysis.title, analysis);
          return;
        }

        setErrorMessage('目前只支援上傳圖片（截圖／照片）或影片檔案喔！');
        return;
      }

      setAnalyzingHint('阿安正在查看您貼上的連結與訊息內容⋯⋯');
      const isUrl = /https?:\/\/\S+/i.test(trimmedInput);
      const displayTitle = isUrl
        ? `連結查證：「${trimmedInput}」`
        : `訊息查證：「${trimmedInput}」`;

      const analysis = await analyzeContent({
        mode: isUrl ? 'url' : 'voice',
        text: trimmedInput,
        url: isUrl ? trimmedInput.match(/https?:\/\/[^\s"'<>]+/i)?.[0] : undefined,
        displayTitle,
      });
      if (!mountedRef.current) return;
      onSubmitVerification(analysis.status, analysis.title, analysis);
    } catch (err) {
      if (!mountedRef.current) return;
      const msg =
        err instanceof Error && err.message
          ? err.message
          : '讀取檔案時發生問題，請換一張截圖或再試一次喔！';
      setErrorMessage(msg);
    } finally {
      if (mountedRef.current) {
        setAnalyzing(false);
        setAnalyzingHint('');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <PageHeader title="截圖・連結查證" backLabel="返回首頁" onBack={onBack} />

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
            把收到的網址／訊息貼在下面，或上傳手機裡的截圖、照片、影片，阿安會「真正看過內容」再回答您！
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
              <span>方法 1：貼上網址或文字訊息</span>
            </span>
            <input
              type="text"
              value={urlInput}
              disabled={analyzing}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setPasteNotice('');
                setErrorMessage('');
              }}
              placeholder="在這裡長按貼上連結或可疑訊息"
              aria-describedby="video-url-hint"
              className="w-full min-h-[60px] px-gutter-md py-gutter-sm rounded-md bg-light-surface border-2 border-light-outline text-light-on-surface font-body text-body-lg placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary disabled:opacity-60"
            />
            <span
              id="video-url-hint"
              className="font-body text-body-md text-light-on-surface-variant"
            >
              支援 YouTube、新聞網址，也可以直接貼上 LINE 收到的文字訊息
            </span>
          </label>

          <button
            type="button"
            disabled={analyzing}
            onClick={handlePaste}
            className="w-full min-h-[56px] rounded-md bg-light-surface-container-low border-2 border-light-outline-variant text-light-on-surface font-label text-label-lg flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm hover:bg-light-surface-container transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60"
          >
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              content_paste
            </span>
            <span>幫我一鍵貼上剛才複製的內容</span>
          </button>

          {pasteNotice && (
            <p className="font-body text-body-md text-light-primary">
              {pasteNotice}
            </p>
          )}
        </section>

        <section className="rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-light-on-surface flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              perm_media
            </span>
            <span>方法 2：上傳截圖、照片或影片</span>
          </h2>

          <label className="w-full min-h-[120px] rounded-lg bg-light-surface-container-low border-2 border-dashed border-light-primary p-gutter-md flex flex-col items-center justify-center gap-gutter-sm cursor-pointer hover:bg-light-surface-container transition-colors duration-150 focus-within:ring-2 focus-within:ring-light-primary">
            <input
              type="file"
              accept="video/*,image/*"
              disabled={analyzing}
              className="sr-only"
              onChange={handleFileChange}
            />
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="已選取的截圖預覽"
                className="max-h-48 w-auto rounded-md border border-light-outline-variant object-contain"
              />
            ) : (
              <span
                className="material-symbols-outlined text-display-lg-mobile text-light-primary"
                aria-hidden="true"
              >
                upload_file
              </span>
            )}
            <span className="font-label text-label-lg text-light-on-surface text-center break-all">
              {selectedFileName
                ? `已選取：${selectedFileName}`
                : '點這裡選擇手機裡的截圖、照片或影片'}
            </span>
          </label>

          {selectedFile && !analyzing && (
            <button
              type="button"
              onClick={clearSelectedFile}
              className="w-full min-h-[48px] rounded-md bg-light-surface border-2 border-light-outline-variant text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-150"
            >
              移除已選取的檔案
            </button>
          )}
        </section>

        {errorMessage && (
          <section
            role="alert"
            className="rounded-xl bg-warning-container text-on-warning-container border-2 border-warning p-gutter-md font-body text-body-md"
          >
            {errorMessage}
          </section>
        )}

        {analyzing && (
          <section
            role="status"
            className="rounded-xl bg-light-surface-container-low border-2 border-light-primary p-gutter-md flex items-center gap-gutter-sm"
          >
            <span
              className="material-symbols-outlined text-headline-md text-light-primary shrink-0"
              aria-hidden="true"
            >
              hourglass_top
            </span>
            <p className="font-body text-body-md text-light-on-surface">
              {analyzingHint || '阿安正在仔細分析您提供的內容⋯⋯'}
            </p>
          </section>
        )}

        <button
          type="button"
          onClick={handleVerify}
          disabled={analyzing}
          className="w-full min-h-[64px] rounded-lg bg-light-primary text-light-on-primary px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-primary-container active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-light-primary disabled:opacity-75 disabled:cursor-wait"
        >
          <span
            className="material-symbols-outlined material-symbols-filled text-headline-lg"
            aria-hidden="true"
          >
            {analyzing ? 'hourglass_top' : 'search_check'}
          </span>
          <span className="font-label text-label-lg whitespace-nowrap">
            {analyzing ? '正在用 AI 分析中⋯⋯' : '開始查證'}
          </span>
        </button>

        <button
          type="button"
          disabled={analyzing}
          onClick={() => onNavigate('verify-history')}
          className="w-full min-h-[56px] rounded-md bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface px-gutter-lg py-gutter-md flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60"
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
