export type SpeechLanguage = 'zh' | 'nan';

const AI_PLAYBACK_RATE = 1.12;
const BROWSER_SPEECH_RATE = 1.0;

let activeAudio: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
const audioUrlCache = new Map<string, string>();
let activeRunId = 0;

function resolveTtsEndpoint(): string | null {
  const configuredTts = (
    import.meta.env.VITE_AI_TTS_URL as string | undefined
  )?.trim();
  if (configuredTts) {
    return configuredTts;
  }
  const configuredVerify = (
    import.meta.env.VITE_AI_API_URL as string | undefined
  )?.trim();
  if (configuredVerify) {
    return configuredVerify.replace(/\/verify\/?$/, '/tts');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('github.io') || host === 'localhost' || host === '127.0.0.1') {
      return null;
    }
    return '/api/tts';
  }
  return null;
}

function getSharedAudioElement(): HTMLAudioElement {
  if (!activeAudio) {
    activeAudio = new Audio();
    activeAudio.preload = 'auto';
  }
  return activeAudio;
}

export function unlockAudioPlayback(): void {
  try {
    const audio = getSharedAudioElement();
    // Play a tiny silent WAV inside a user gesture so Safari allows async AI audio playback afterwards
    if (audio.paused && !audio.src) {
      audio.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audio.pause();
          audio.currentTime = 0;
        }).catch(() => {
          // ignore unlock rejection
        });
      }
    }
  } catch {
    // ignore
  }
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function pcm16ToWavBlob(pcmBytes: Uint8Array, sampleRate = 24000): Blob {
  const buffer = new ArrayBuffer(44 + pcmBytes.length);
  const view = new DataView(buffer);
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, 'data');
  view.setUint32(40, pcmBytes.length, true);

  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: 'audio/wav' });
}

function createAudioBlobUrl(base64: string, mimeType: string): string {
  const bytes = base64ToUint8Array(base64);
  const lower = mimeType.toLowerCase();

  if (lower.includes('l16') || lower.includes('pcm')) {
    const rateMatch = mimeType.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    return URL.createObjectURL(pcm16ToWavBlob(bytes, sampleRate));
  }

  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return URL.createObjectURL(new Blob([copy.buffer], { type: mimeType || 'audio/wav' }));
}

export function speakText(
  text: string,
  onEnd?: () => void,
  onError?: () => void,
  lang: string = 'zh-TW'
): boolean {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = BROWSER_SPEECH_RATE;
      utter.onend = () => {
        onEnd?.();
      };
      utter.onerror = () => {
        onError?.();
        onEnd?.();
      };
      window.speechSynthesis.speak(utter);
      return true;
    }
  } catch {
    // Graceful fallback when speech synthesis is unavailable
  }
  return false;
}

export interface AiSpeechCallbacks {
  onLoading?: () => void;
  onStart?: (source: 'ai' | 'browser') => void;
  onEnd?: () => void;
}

export async function speakWithAiVoice(
  text: string,
  callbacks: AiSpeechCallbacks = {},
  language: SpeechLanguage = 'zh'
): Promise<boolean> {
  const cleanText = text.replace(/[「」]/g, '').trim();
  if (!cleanText) {
    callbacks.onEnd?.();
    return false;
  }

  stopSpeaking();
  const runId = activeRunId;
  const cacheKey = `${language}::${cleanText}`;

  const fallbackToBrowser = (): boolean => {
    if (runId !== activeRunId) return false;
    const browserLang = language === 'nan' ? 'nan-TW' : 'zh-TW';
    const started = speakText(cleanText, callbacks.onEnd, undefined, browserLang);
    if (started) {
      callbacks.onStart?.('browser');
      return true;
    }
    callbacks.onEnd?.();
    return false;
  };

  const playUrl = async (url: string): Promise<boolean> => {
    if (runId !== activeRunId) return false;
    const audio = getSharedAudioElement();
    audio.src = url;
    audio.currentTime = 0;
    audio.preservesPitch = true;
    audio.playbackRate = AI_PLAYBACK_RATE;

    return new Promise<boolean>((resolve) => {
      const cleanup = () => {
        audio.onended = null;
        audio.onerror = null;
      };
      audio.onended = () => {
        cleanup();
        if (runId === activeRunId) {
          callbacks.onEnd?.();
        }
        resolve(true);
      };
      audio.onerror = () => {
        cleanup();
        resolve(false);
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (runId === activeRunId) {
              callbacks.onStart?.('ai');
            }
          })
          .catch(() => {
            cleanup();
            resolve(false);
          });
      } else {
        if (runId === activeRunId) {
          callbacks.onStart?.('ai');
        }
      }
    });
  };

  const cachedUrl = audioUrlCache.get(cacheKey);
  if (cachedUrl) {
    const played = await playUrl(cachedUrl);
    if (played) return true;
    return fallbackToBrowser();
  }

  const endpoint = resolveTtsEndpoint();
  if (!endpoint) {
    return fallbackToBrowser();
  }

  callbacks.onLoading?.();
  const controller = new AbortController();
  activeAbort = controller;
  const timer = window.setTimeout(() => controller.abort(), 22000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: cleanText, language }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
    };
    if (!data.audioBase64) {
      throw new Error('Missing audioBase64');
    }

    if (runId !== activeRunId) return false;

    const blobUrl = createAudioBlobUrl(
      data.audioBase64,
      data.mimeType || 'audio/wav'
    );
    audioUrlCache.set(cacheKey, blobUrl);

    const played = await playUrl(blobUrl);
    if (played) return true;
    return fallbackToBrowser();
  } catch {
    if (runId !== activeRunId) return false;
    return fallbackToBrowser();
  } finally {
    window.clearTimeout(timer);
    if (activeAbort === controller) {
      activeAbort = null;
    }
  }
}

export function stopSpeaking(): void {
  activeRunId += 1;
  try {
    activeAbort?.abort();
    activeAbort = null;
  } catch {
    // ignore
  }
  try {
    if (activeAudio) {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    }
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore errors on unsupported platforms
  }
}
