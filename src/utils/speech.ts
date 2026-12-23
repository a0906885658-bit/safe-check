export function speakText(
  text: string,
  onEnd?: () => void,
  onError?: () => void
): boolean {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-TW';
      utter.rate = 0.85;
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

export function stopSpeaking(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore errors on unsupported platforms
  }
}
