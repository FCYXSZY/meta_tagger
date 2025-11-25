import JSZip from 'jszip';
import { ProcessedImage } from '../types';
import { GENERATED_HTML_TEMPLATE } from '../constants';

// Helper to resize image for the report (to keep file size reasonable)
async function createThumbnailBase64(file: File): Promise<string> {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 300;
            const scale = MAX_WIDTH / img.width;
            canvas.width = MAX_WIDTH;
            canvas.height = img.height * scale;
            
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.7)); // Moderate compression
            } else {
                resolve('');
            }
        };
        img.src = URL.createObjectURL(file);
    });
}

export async function generateDatasetZip(images: ProcessedImage[]): Promise<Blob> {
    const zip = new JSZip();
    let htmlContent = '';

    for (const img of images) {
        // 1. Add .txt file to ZIP
        const txtFileName = img.name.substring(0, img.name.lastIndexOf('.')) + '.txt';
        const tagContent = img.tags.join(', ');
        zip.file(txtFileName, tagContent);

        // 2. Prepare HTML Card
        // We generate a base64 thumbnail for the HTML so it is self-contained
        const thumbBase64 = await createThumbnailBase64(img.file);
        
        htmlContent += `
        <div class="card">
            <div class="img-container">
                <img src="${thumbBase64}" alt="${img.name}" loading="lazy">
            </div>
            <div class="content">
                <div class="filename">${img.name}</div>
                <div class="tags-box">${tagContent}</div>
                <div class="actions">
                    <button class="btn-copy" onclick="copyToClipboard(this, '${tagContent.replace(/'/g, "\\'")}')">Copy Tags</button>
                </div>
            </div>
        </div>`;
    }

    // 3. Add HTML file to ZIP
    zip.file('dataset_reference.html', GENERATED_HTML_TEMPLATE(htmlContent));

    // 4. Generate Async
    return zip.generateAsync({ type: 'blob' });
}