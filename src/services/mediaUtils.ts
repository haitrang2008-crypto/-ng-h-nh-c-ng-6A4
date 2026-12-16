export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function splitIntoChunks(dataUrl: string, chunkSize = 550000): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < dataUrl.length; i += chunkSize) {
    chunks.push(dataUrl.slice(i, i + chunkSize));
  }
  return chunks;
}

export async function compressImageDataUrl(
  dataUrl: string,
  maxWidth = 1400,
  maxChars = 750000
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  if (dataUrl.length <= maxChars) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);

      const qualities = [0.85, 0.72, 0.58];
      for (const q of qualities) {
        const compressed = canvas.toDataURL('image/jpeg', q);
        if (compressed.length <= maxChars) {
          resolve(compressed);
          return;
        }
      }
      resolve(canvas.toDataURL('image/jpeg', 0.45));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}
