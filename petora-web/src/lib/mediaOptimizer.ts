export interface OptimizedImageResult {
  dataUrl: string;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  mimeType: string;
}

export interface OptimizedVideoResult {
  dataUrl: string;
  duration: number;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  savedPercent: number;
  width: number;
  height: number;
  mimeType: string;
  wasCompressed: boolean;
}

export interface OptimizeImageOptions {
  maxDimension?: number;
  targetMaxBytes?: number;
  initialQuality?: number;
  minQuality?: number;
}

export interface OptimizeVideoOptions {
  maxDurationSeconds?: number;
  maxDimension?: number;
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
  skipThresholdBytes?: number;
  onProgress?: (percent: number) => void;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read media data."));
    reader.readAsDataURL(blob);
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function supportsWebpEncoding(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    c.width = 2;
    c.height = 2;
    return c.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    return false;
  }
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image file."));
    };
    img.src = url;
  });
}

/**
 * Optimizes an image client-side before upload:
 * - Resizes oversized photos down to a crisp max dimension (default 1440px) preserving aspect ratio
 * - Encodes to WebP (with JPEG fallback) using perceptual quality steps to preserve sharpness
 * - Never increases file size (falls back to original if already smaller)
 */
export async function optimizeImageFile(
  file: File,
  options: OptimizeImageOptions = {}
): Promise<OptimizedImageResult> {
  const {
    maxDimension = 1440,
    targetMaxBytes = 420 * 1024, // 420 KB target for crisp listing photos
    initialQuality = 0.84,
    minQuality = 0.72,
  } = options;

  const img = await loadImageFromFile(file);
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;

  const scale =
    Math.max(naturalW, naturalH) > maxDimension
      ? maxDimension / Math.max(naturalW, naturalH)
      : 1;

  const targetW = Math.max(1, Math.round(naturalW * scale));
  const targetH = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const rawDataUrl = await blobToDataUrl(file);
    return {
      dataUrl: rawDataUrl,
      originalSize: file.size,
      optimizedSize: file.size,
      savedBytes: 0,
      savedPercent: 0,
      width: naturalW,
      height: naturalH,
      mimeType: file.type,
    };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const preferredMime = supportsWebpEncoding() ? "image/webp" : "image/jpeg";

  let bestBlob: Blob | null = null;
  const qualitySteps = [initialQuality, 0.78, minQuality].filter(
    (q, idx, arr) => q >= minQuality && arr.indexOf(q) === idx
  );

  for (const q of qualitySteps) {
    const blob = await canvasToBlob(canvas, preferredMime, q);
    if (!blob) continue;
    bestBlob = blob;
    if (blob.size <= targetMaxBytes) {
      break;
    }
  }

  // If compression did not reduce size (e.g. already tiny WebP), keep original
  if (!bestBlob || bestBlob.size >= file.size) {
    const rawDataUrl = await blobToDataUrl(file);
    return {
      dataUrl: rawDataUrl,
      originalSize: file.size,
      optimizedSize: file.size,
      savedBytes: 0,
      savedPercent: 0,
      width: naturalW,
      height: naturalH,
      mimeType: file.type,
    };
  }

  const optimizedDataUrl = await blobToDataUrl(bestBlob);
  const savedBytes = Math.max(0, file.size - bestBlob.size);
  const savedPercent = file.size > 0 ? Math.round((savedBytes / file.size) * 100) : 0;

  return {
    dataUrl: optimizedDataUrl,
    originalSize: file.size,
    optimizedSize: bestBlob.size,
    savedBytes,
    savedPercent,
    width: targetW,
    height: targetH,
    mimeType: bestBlob.type || preferredMime,
  };
}

function pickSupportedVideoMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return null;
}

interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
}

function readVideoMetadata(file: File): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onloadedmetadata = () => {
      const duration = video.duration;
      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;
      URL.revokeObjectURL(objectUrl);
      resolve({ duration, width, height });
    };

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unsupported video format. Please upload MP4 or WEBM."));
    };

    video.src = objectUrl;
  });
}

function transcodeVideoInBrowser(
  file: File,
  targetW: number,
  targetH: number,
  duration: number,
  mimeType: string,
  videoBitsPerSecond: number,
  audioBitsPerSecond: number,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = objectUrl;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Canvas not available for video optimization."));
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    let rafId = 0;
    let recorder: MediaRecorder | null = null;
    const chunks: BlobPart[] = [];
    let combinedStream: MediaStream | null = null;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      try {
        video.pause();
      } catch {
        // ignore
      }
      if (combinedStream) {
        combinedStream.getTracks().forEach((t) => t.stop());
      }
      URL.revokeObjectURL(objectUrl);
    };

    video.onloadeddata = async () => {
      try {
        const canvasStream = canvas.captureStream(30);
        const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

        // Preserve audio tracks if supported by the browser
        const videoWithCapture = video as HTMLVideoElement & {
          captureStream?: () => MediaStream;
          mozCaptureStream?: () => MediaStream;
        };
        try {
          const sourceStream =
            videoWithCapture.captureStream?.() || videoWithCapture.mozCaptureStream?.();
          if (sourceStream) {
            sourceStream.getAudioTracks().forEach((audioTrack) => tracks.push(audioTrack));
          }
        } catch {
          // Proceed with video-only track if audio capture is restricted
        }

        combinedStream = new MediaStream(tracks);
        recorder = new MediaRecorder(combinedStream, {
          mimeType,
          videoBitsPerSecond,
          audioBitsPerSecond,
        });

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunks.push(ev.data);
          }
        };

        recorder.onstop = () => {
          cleanup();
          const outBlob = new Blob(chunks, { type: mimeType.split(";")[0] || "video/webm" });
          resolve(outBlob);
        };

        recorder.onerror = () => {
          cleanup();
          reject(new Error("Video compression failed."));
        };

        const renderFrame = () => {
          if (video.paused || video.ended) return;
          ctx.drawImage(video, 0, 0, targetW, targetH);
          if (onProgress && duration > 0) {
            const pct = Math.min(99, Math.round((video.currentTime / duration) * 100));
            onProgress(pct);
          }
          rafId = requestAnimationFrame(renderFrame);
        };

        video.onended = () => {
          if (onProgress) onProgress(100);
          if (recorder && recorder.state !== "inactive") {
            recorder.stop();
          }
        };

        recorder.start(250);
        await video.play();
        renderFrame();
      } catch (err) {
        cleanup();
        reject(err instanceof Error ? err : new Error("Could not start video optimization."));
      }
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Could not play video for optimization."));
    };
  });
}

/**
 * Validates (max 30s) and optimizes a video client-side before upload:
 * - Skips re-encoding if already compact (<= 2.5MB and <= 720p) to avoid generation loss
 * - Downscales 1080p/4K clips to crisp 720p HD (even dimensions) at ~1.2 Mbps VP9/H.264
 * - Falls back gracefully to original if MediaRecorder is unavailable or produces a larger file
 */
export async function optimizeVideoFile(
  file: File,
  options: OptimizeVideoOptions = {}
): Promise<OptimizedVideoResult> {
  const {
    maxDurationSeconds = 30.5,
    maxDimension = 720,
    videoBitsPerSecond = 1_200_000,
    audioBitsPerSecond = 96_000,
    skipThresholdBytes = 2.5 * 1024 * 1024,
    onProgress,
  } = options;

  const meta = await readVideoMetadata(file);

  if (!Number.isFinite(meta.duration) || meta.duration <= 0) {
    throw new Error("Could not read video duration. Please try another clip.");
  }

  if (meta.duration > maxDurationSeconds) {
    throw new Error(
      `Video must be 30 seconds or shorter (selected clip is ${Math.ceil(meta.duration)}s).`
    );
  }

  const longestEdge = Math.max(meta.width, meta.height);
  const alreadyCompact = file.size <= skipThresholdBytes && longestEdge <= maxDimension;
  const supportedMime = pickSupportedVideoMime();

  if (alreadyCompact || !supportedMime) {
    const rawDataUrl = await blobToDataUrl(file);
    return {
      dataUrl: rawDataUrl,
      duration: Math.round(meta.duration),
      originalSize: file.size,
      optimizedSize: file.size,
      savedBytes: 0,
      savedPercent: 0,
      width: meta.width,
      height: meta.height,
      mimeType: file.type,
      wasCompressed: false,
    };
  }

  // Scale down to maxDimension while keeping dimensions even (required by video codecs)
  const scale = longestEdge > maxDimension ? maxDimension / longestEdge : 1;
  const targetW = Math.max(2, Math.round((meta.width * scale) / 2) * 2);
  const targetH = Math.max(2, Math.round((meta.height * scale) / 2) * 2);

  try {
    const compressedBlob = await transcodeVideoInBrowser(
      file,
      targetW,
      targetH,
      meta.duration,
      supportedMime,
      videoBitsPerSecond,
      audioBitsPerSecond,
      onProgress
    );

    // Keep compressed only if it actually saved space
    if (compressedBlob.size > 0 && compressedBlob.size < file.size) {
      const optimizedDataUrl = await blobToDataUrl(compressedBlob);
      const savedBytes = file.size - compressedBlob.size;
      const savedPercent = Math.round((savedBytes / file.size) * 100);
      return {
        dataUrl: optimizedDataUrl,
        duration: Math.round(meta.duration),
        originalSize: file.size,
        optimizedSize: compressedBlob.size,
        savedBytes,
        savedPercent,
        width: targetW,
        height: targetH,
        mimeType: compressedBlob.type || supportedMime,
        wasCompressed: true,
      };
    }
  } catch {
    // Graceful fallback below if browser blocks canvas/stream recording
  }

  // Fallback to original file if it's within safe size limit
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(
      "Could not compress this large video in your browser. Please upload a clip under 15MB."
    );
  }

  const rawDataUrl = await blobToDataUrl(file);
  return {
    dataUrl: rawDataUrl,
    duration: Math.round(meta.duration),
    originalSize: file.size,
    optimizedSize: file.size,
    savedBytes: 0,
    savedPercent: 0,
    width: meta.width,
    height: meta.height,
    mimeType: file.type,
    wasCompressed: false,
  };
}
