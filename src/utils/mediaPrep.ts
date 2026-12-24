export interface PreparedImagePayload {
  mimeType: string;
  data: string;
}

function loadImageElement(file: File): Promise<{
  img: HTMLImageElement;
  objectUrl: string;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('無法讀取這張圖片檔案'));
    };
    img.src = objectUrl;
  });
}

function canvasToJpegBase64(
  canvas: HTMLCanvasElement,
  quality: number
): string {
  const dataUrl = canvas.toDataURL('image/jpeg', quality);
  return dataUrl.replace(/^data:image\/jpeg;base64,/i, '');
}

/**
 * Compresses and resizes an uploaded image/screenshot so it fits comfortably
 * inside serverless payload limits while staying sharp enough for OCR.
 */
export async function prepareImageForAi(
  file: File,
  maxDimension = 1280
): Promise<PreparedImagePayload> {
  const { img, objectUrl } = await loadImageElement(file);
  try {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH, 1));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('瀏覽器無法處理圖片');
    }

    // Fill white background so transparent PNGs stay readable as JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.drawImage(img, 0, 0, dstW, dstH);

    let data = canvasToJpegBase64(canvas, 0.82);
    if (data.length > 2_600_000) {
      data = canvasToJpegBase64(canvas, 0.62);
    }

    return {
      mimeType: 'image/jpeg',
      data,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function seekVideo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => {
      cleanup();
      resolve();
    }, 3500);

    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      resolve();
    };
    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };

    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    try {
      video.currentTime = timeSec;
    } catch {
      cleanup();
      resolve();
    }
  });
}

/**
 * Extracts up to 3 representative frames from a local video file on the client
 * so Gemini can inspect the actual visual content without uploading the whole video.
 */
export async function extractVideoFramesForAi(
  file: File,
  maxFrames = 3,
  maxDimension = 960
): Promise<PreparedImagePayload[]> {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.crossOrigin = 'anonymous';
  video.src = objectUrl;

  try {
    const loaded = await new Promise<boolean>((resolve) => {
      const timeout = window.setTimeout(() => {
        cleanup();
        resolve(false);
      }, 6000);
      const onLoaded = () => {
        cleanup();
        resolve(true);
      };
      const onError = () => {
        cleanup();
        resolve(false);
      };
      const cleanup = () => {
        window.clearTimeout(timeout);
        video.removeEventListener('loadeddata', onLoaded);
        video.removeEventListener('error', onError);
      };
      video.addEventListener('loadeddata', onLoaded);
      video.addEventListener('error', onError);
      video.load();
    });

    if (!loaded || !video.videoWidth || !video.videoHeight) {
      return [];
    }

    const duration = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration
      : 0;
    const fractions = duration > 1 ? [0.1, 0.5, 0.85] : [0];
    const targetTimes = fractions
      .slice(0, maxFrames)
      .map((f) => Math.max(0, Math.min(duration * f, Math.max(0, duration - 0.1))));

    const scale = Math.min(1, maxDimension / Math.max(video.videoWidth, video.videoHeight, 1));
    const dstW = Math.max(1, Math.round(video.videoWidth * scale));
    const dstH = Math.max(1, Math.round(video.videoHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];

    const frames: PreparedImagePayload[] = [];
    for (const timeSec of targetTimes) {
      await seekVideo(video, timeSec);
      try {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, dstW, dstH);
        ctx.drawImage(video, 0, 0, dstW, dstH);
        const data = canvasToJpegBase64(canvas, 0.72);
        if (data) {
          frames.push({ mimeType: 'image/jpeg', data });
        }
      } catch {
        // skip tainted or unreadable frame
      }
    }

    return frames;
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
