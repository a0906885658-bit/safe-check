import { useState } from 'react';
import { IMAGES, QUIZ_QUESTIONS } from '../data/anxinData';
import { PageHeader } from '../components/PageHeader';
import { SafeImage } from '../components/SafeImage';

interface ScamAcademyScreenProps {
  onBack: () => void;
  onQuizCorrect?: () => void;
}

export function ScamAcademyScreen({
  onBack,
  onQuizCorrect,
}: ScamAcademyScreenProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>(
    'idle'
  );
  const [rewardedIds, setRewardedIds] = useState<string[]>([]);

  const currentQ = QUIZ_QUESTIONS[questionIndex];

  const handleAnswer = (idx: number, isCorrect: boolean) => {
    setSelectedIndex(idx);
    setAnswerState(isCorrect ? 'correct' : 'wrong');
    if (isCorrect && !rewardedIds.includes(currentQ.id)) {
      setRewardedIds((prev) => [...prev, currentQ.id]);
      onQuizCorrect?.();
    }
  };

  const handleNextQuestion = () => {
    setQuestionIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
    setSelectedIndex(null);
    setAnswerState('idle');
  };

  return (
    <div className="min-h-screen flex flex-col pb-28 bg-light-surface">
      <PageHeader title="防詐小學堂" backLabel="返回首頁" onBack={onBack} />

      <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
        <article className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant overflow-hidden flex flex-col">
          <SafeImage
            src={IMAGES.academyFakeVideoClue}
            alt="用放大鏡觀察影片中人物嘴型和臉頰邊緣的教學圖"
            className="w-full h-48 object-cover"
            fallbackIcon="zoom_in"
            fallbackLabel="辨識假影片線索"
          />
          <div className="p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="self-start font-label text-label-md text-light-primary">
              今日小知識
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              看這 2 個地方，認出假影片！
            </h2>
            <ul className="flex flex-col gap-gutter-sm pt-gutter-xs">
              <li className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined material-symbols-filled text-title-lg text-light-primary shrink-0 mt-1"
                  aria-hidden="true"
                >
                  looks_one
                </span>
                <p className="font-body text-body-lg text-light-on-surface">
                  講話時<strong>嘴巴動得怪怪的</strong>，或幾乎不眨眼睛。
                </p>
              </li>
              <li className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined material-symbols-filled text-title-lg text-light-primary shrink-0 mt-1"
                  aria-hidden="true"
                >
                  looks_two
                </span>
                <p className="font-body text-body-lg text-light-on-surface">
                  聲音聽起來平平的，像機器人在念稿。
                </p>
              </li>
            </ul>
          </div>
        </article>

        <section className="rounded-xl bg-light-surface-container-low border-2 border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-md text-light-primary shrink-0"
                aria-hidden="true"
              >
                quiz
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                隨堂趣味測驗
              </h2>
            </div>
            <span className="font-body text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {questionIndex + 1} / {QUIZ_QUESTIONS.length}
            </span>
          </div>

          <p className="font-headline text-title-lg text-light-on-surface text-pretty">
            {currentQ.question}
          </p>

          <div className="flex flex-col gap-gutter-sm">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedIndex === idx;
              let btnClass =
                'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container';
              if (isSelected && answerState === 'correct') {
                btnClass =
                  'bg-success-container border-success text-on-success-container';
              } else if (isSelected && answerState === 'wrong') {
                btnClass =
                  'bg-warning-container border-warning text-on-warning-container';
              }
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleAnswer(idx, opt.isCorrect)}
                  className={`w-full min-h-[60px] text-left rounded-lg border-2 p-gutter-md font-body text-body-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${btnClass}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {answerState === 'correct' && (
            <div
              role="status"
              className="rounded-lg bg-success-container text-on-success-container border-2 border-success p-gutter-md flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start gap-gutter-sm">
                <span
                  className="material-symbols-outlined material-symbols-filled text-headline-lg text-success shrink-0"
                  aria-hidden="true"
                >
                  celebration
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-title-lg">
                    {currentQ.correctTitle}
                  </span>
                  <p className="font-body text-body-md">
                    {currentQ.correctBody}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="self-start min-h-[44px] px-gutter-md rounded-md bg-success text-on-success font-label text-label-md hover:brightness-95 transition-all duration-150"
              >
                再練習下一題
              </button>
            </div>
          )}

          {answerState === 'wrong' && (
            <div
              role="status"
              className="rounded-lg bg-warning-container text-on-warning-container border-2 border-warning p-gutter-md flex items-start gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined material-symbols-filled text-headline-lg text-warning shrink-0"
                aria-hidden="true"
              >
                favorite
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-lg">
                  {currentQ.wrongTitle}
                </span>
                <p className="font-body text-body-md">{currentQ.wrongBody}</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
