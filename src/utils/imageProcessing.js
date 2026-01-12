import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export const loadImage = (src) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
};

export const splitImage = async (imageSrc, lines, filename = 'split-image') => {
  const img = await loadImage(imageSrc);
  const { naturalWidth, naturalHeight } = img;
  
  // Sort lines by axis and position
  // Filter out duplicates or out-of-bounds
  const xCuts = [0, ...lines
    .filter(l => l.axis === 'x')
    .map(l => l.value)
    .sort((a, b) => a - b)
    .filter(v => v > 0 && v < naturalWidth), naturalWidth];
    
  const yCuts = [0, ...lines
    .filter(l => l.axis === 'y')
    .map(l => l.value)
    .sort((a, b) => a - b)
    .filter(v => v > 0 && v < naturalHeight), naturalHeight];

  // Remove duplicate points if any (due to 0 or max being added multiple times or user error)
  const uniqueXCuts = [...new Set(xCuts)];
  const uniqueYCuts = [...new Set(yCuts)];

  const blobs = [];
  
  // Create canvas for drawing
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < uniqueYCuts.length - 1; i++) {
    for (let j = 0; j < uniqueXCuts.length - 1; j++) {
        const x = uniqueXCuts[j];
        const y = uniqueYCuts[i];
        const width = uniqueXCuts[j+1] - x;
        const height = uniqueYCuts[i+1] - y;
        
        if (width <= 0 || height <= 0) continue;

        canvas.width = width;
        canvas.height = height;
        
        ctx.drawImage(img, x, y, width, height, 0, 0, width, height);
        
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        blobs.push({ 
            blob, 
            name: `${filename}_row${i+1}_col${j+1}.png`,
            x, y, width, height
        });
    }
  }

  return blobs;
};

export const downloadBlobs = (blobs) => {
  if (blobs.length === 0) return;
  
  if (blobs.length === 1) {
    saveAs(blobs[0].blob, blobs[0].name);
  } else {
    const zip = new JSZip();
    blobs.forEach(b => {
        zip.file(b.name, b.blob);
    });
    zip.generateAsync({ type: 'blob' }).then(content => {
        saveAs(content, 'split-images.zip');
    });
  }
};
