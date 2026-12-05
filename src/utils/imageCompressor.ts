export interface CompressedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
  quality: number;
}

const TARGET_MAX_BYTES = 150 * 1024; // 150 KB target
const HARD_MAX_BYTES = 200 * 1024; // Strict < 200 KB cap for Firestore document safety

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl.length;
  const base64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((base64.length * 3) / 4);
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode uploaded image file.'));
    };
    img.src = objectUrl;
  });
}

export async function compressImageToWebp(
  file: File,
  targetWidth: number,
  targetHeight: number
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a JPG, PNG, or WebP image.');
  }

  const img = await loadImageFromFile(file);
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable in this browser.');
  }

  const targetRatio = targetWidth / targetHeight;
  const sourceRatio = img.naturalWidth / img.naturalHeight;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (sourceRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else if (sourceRatio < targetRatio) {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);

  const qualities = [0.85, 0.78, 0.72, 0.65, 0.58, 0.5, 0.42];
  let bestDataUrl = '';
  let bestBytes = Infinity;
  let bestQuality = qualities[0];

  for (const q of qualities) {
    const candidate = canvas.toDataURL('image/webp', q);
    if (!candidate.startsWith('data:image/webp')) {
      throw new Error('Browser does not support WebP canvas encoding.');
    }
    const bytes = estimateBase64Bytes(candidate);
    bestDataUrl = candidate;
    bestBytes = bytes;
    bestQuality = q;
    if (bytes <= TARGET_MAX_BYTES) {
      break;
    }
  }

  if (bestBytes > HARD_MAX_BYTES) {
    throw new Error(
      `Compressed image is ${(bestBytes / 1024).toFixed(1)} KB, exceeding the 200 KB Firestore limit. Try a simpler image.`
    );
  }

  return {
    dataUrl: bestDataUrl,
    width: targetWidth,
    height: targetHeight,
    bytes: bestBytes,
    quality: bestQuality,
  };
}

export function compressGuideImageTo1200x675(file: File): Promise<CompressedImageResult> {
  return compressImageToWebp(file, 1200, 675);
}

export function compressPosterImageTo600x900(file: File): Promise<CompressedImageResult> {
  return compressImageToWebp(file, 600, 900);
}
