export async function normalizeLogoFile(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await loadImage(rawDataUrl);
  const maxDimension = 480;
  let targetW = img.naturalWidth || img.width || 240;
  let targetH = img.naturalHeight || img.height || 240;

  if (targetW > maxDimension || targetH > maxDimension) {
    const scale = Math.min(maxDimension / targetW, maxDimension / targetH);
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }
  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/png');
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Format gambar tidak dapat dimuat.'));
    img.src = src;
  });
}

export async function computeFittedDimensions(
  dataUrl: string,
  maxSizePx: number
): Promise<{ width: number; height: number }> {
  try {
    const img = await loadImage(dataUrl);
    const natW = img.naturalWidth || img.width || maxSizePx;
    const natH = img.naturalHeight || img.height || maxSizePx;
    const scale = Math.min(maxSizePx / natW, maxSizePx / natH);
    return {
      width: Math.max(16, Math.round(natW * scale)),
      height: Math.max(16, Math.round(natH * scale)),
    };
  } catch {
    return { width: maxSizePx, height: maxSizePx };
  }
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const parts = dataUrl.split(',');
  const base64 = parts.length > 1 ? parts[1] : parts[0];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
