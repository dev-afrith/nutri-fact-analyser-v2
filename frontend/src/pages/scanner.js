import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, setState } from '../state/store.js';
import { showToast } from '../components/feedback.js';
import { announce, escapeHtml } from '../utils/a11y.js';

export function renderScannerPage(root, navigate) {
  let activeTab = 'camera'; // 'camera' | 'upload' | 'url' | 'barcode' | 'ocr' | 'manual'
  let mediaStream = null;
  let facingMode = 'environment';
  let capturedBlob = null;
  let capturedPreviewUrl = '';
  let detectedItems = []; // Multi-food detection items awaiting user confirmation
  let ocrText = '';
  let ocrParsed = null;
  let barcodeAbort = null;
  let zxingReader = null;

  function stopCamera() {
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    if (zxingReader) {
      try {
        zxingReader.reset();
      } catch {
        // ignore
      }
      zxingReader = null;
    }
  }

  async function compressImageFile(fileOrBlob, maxDim = 1280, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(fileOrBlob);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error('Image compression failed'));
            resolve(blob);
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Invalid or corrupted image file.'));
      };
      img.src = url;
    });
  }

  function render() {
    stopCamera();

    const tabs = [
      { id: 'camera', label: 'Live Camera', icon: 'camera' },
      { id: 'upload', label: 'Upload', icon: 'upload' },
      { id: 'url', label: 'Image URL', icon: 'link' },
      { id: 'barcode', label: 'Barcode', icon: 'barcode' },
      { id: 'ocr', label: 'Label OCR', icon: 'ocr' },
      { id: 'manual', label: 'Manual Search', icon: 'search' },
    ];

    const contentHtml = `
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 class="font-headline text-headline-lg">AI Food Scanner</h1>
            <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Identify natural foods, cooked meals, barcodes, or nutrition labels. Confirm before analysis.
            </p>
          </div>
        </div>

        <!-- Mode Selector -->
        <div role="tablist" aria-label="Scanning modes" class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          ${tabs
            .map(
              (t) => `
            <button type="button" role="tab" aria-selected="${activeTab === t.id}" data-tab="${t.id}" class="min-h-[44px] px-4 py-2 rounded-full text-label-md inline-flex items-center gap-2 shrink-0 border transition-colors ${
                activeTab === t.id
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-transparent shadow-sm'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }">
              ${icon(t.icon, 'w-4 h-4')}
              <span>${t.label}</span>
            </button>`
            )
            .join('')}
        </div>

        <!-- Scanner Stage + Guidance -->
        <div class="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-5 items-start">
          <section id="scanner-stage" class="w-full max-w-[620px] rounded-xl bg-gradient-to-br from-light-secondary-container/50 via-light-surface-container-lowest to-light-primary-container/40 dark:from-dark-secondary-container/30 dark:via-dark-surface-container-low dark:to-dark-primary-container/25 border border-light-secondary/20 dark:border-dark-secondary/25 p-4 sm:p-5 shadow-ambient-lg space-y-5">
            ${renderActiveTabContent()}
          </section>

          <aside class="hidden xl:flex flex-col gap-3" aria-label="Scanning tips">
            <div class="rounded-xl glass-panel p-4 space-y-3">
              <p class="text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface">For a clean read</p>
              <ul class="space-y-2.5">
                ${[
                  ['sun', 'Daylight or a bright kitchen light beats a flash.'],
                  ['scan', 'One plate per frame — fill about 70% of the box.'],
                  ['check-circle', 'Hold steady for two seconds before capturing.'],
                ]
                  .map(
                    ([ic, text]) => `<li class="flex items-start gap-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span class="w-6 h-6 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">${icon(ic, 'w-3.5 h-3.5')}</span>
                      <span>${text}</span>
                    </li>`
                  )
                  .join('')}
              </ul>
            </div>
            <div class="rounded-xl bg-light-tertiary-container/60 dark:bg-dark-tertiary-container/25 border border-light-tertiary/20 dark:border-dark-tertiary/20 p-4 space-y-1.5">
              <p class="text-label-md font-semibold text-light-on-tertiary-container dark:text-dark-on-tertiary-container">Nothing is saved yet</p>
              <p class="text-body-sm text-light-on-tertiary-container/85 dark:text-dark-on-tertiary-container/85">You confirm the food, the portion and the result before anything is added to your history.</p>
            </div>
          </aside>
        </div>

        <!-- Confirmation Panel (for AI Multi-Food / Identified Food) -->
        ${detectedItems.length ? renderConfirmationPanel() : ''}
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'scanner', contentHtml });
    bindShellEvents(root, () => render());
    bindTabEvents();
  }

  function renderActiveTabContent() {
    if (activeTab === 'camera') {
      return `
        <div class="space-y-4">
          <div class="relative rounded-lg overflow-hidden bg-black aspect-[4/3] max-h-[420px] flex items-center justify-center">
            ${
              capturedPreviewUrl
                ? `<img src="${capturedPreviewUrl}" alt="Captured food preview" class="w-full h-full object-contain" />`
                : `<video id="camera-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
                   <div class="pointer-events-none absolute inset-6 border-2 border-white/30 rounded-lg">
                     <span class="absolute -top-0.5 -left-0.5 w-6 h-6 border-t-4 border-l-4 border-dark-primary rounded-tl-md"></span>
                     <span class="absolute -top-0.5 -right-0.5 w-6 h-6 border-t-4 border-r-4 border-dark-primary rounded-tr-md"></span>
                     <span class="absolute -bottom-0.5 -left-0.5 w-6 h-6 border-b-4 border-l-4 border-dark-primary rounded-bl-md"></span>
                     <span class="absolute -bottom-0.5 -right-0.5 w-6 h-6 border-b-4 border-r-4 border-dark-primary rounded-br-md"></span>
                     <div class="h-0.5 w-full bg-dark-primary/70 animate-scan-beam"></div>
                   </div>`
            }
            <div id="camera-status" class="hidden absolute inset-0 bg-dark-surface/90 text-dark-on-surface flex flex-col items-center justify-center p-6 text-center gap-3"></div>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3">
            ${
              capturedPreviewUrl
                ? `<button type="button" id="retake-btn" class="min-h-[44px] px-5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg inline-flex items-center gap-2">${icon('undo', 'w-4 h-4')} Retake</button>
                   <button type="button" id="recognize-captured-btn" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">${icon('sparkles', 'w-4 h-4')} Identify Food</button>`
                : `<button type="button" id="switch-cam-btn" class="min-h-[44px] px-4 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-md inline-flex items-center gap-2">${icon('refresh', 'w-4 h-4')} Switch Camera</button>
                   <button type="button" id="capture-btn" class="min-h-[48px] px-7 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">${icon('camera', 'w-5 h-5')} Capture</button>`
            }
          </div>
        </div>
      `;
    }

    if (activeTab === 'upload') {
      return `
        <div class="space-y-4">
          <label for="file-upload-input" class="block border-2 border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-8 text-center cursor-pointer hover:border-light-primary dark:hover:border-dark-primary transition-colors">
            <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
              ${icon('upload', 'w-6 h-6')}
            </div>
            <p class="font-headline text-title-md">Upload a food photo</p>
            <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">JPEG, PNG, or WebP up to 10 MB. Large images are automatically compressed.</p>
            <input id="file-upload-input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
          </label>
          ${
            capturedPreviewUrl
              ? `<div class="space-y-3">
                  <img src="${capturedPreviewUrl}" alt="Uploaded food preview" class="max-h-64 mx-auto rounded-lg object-contain" />
                  <div class="text-center">
                    <button type="button" id="recognize-captured-btn" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">${icon('sparkles', 'w-4 h-4')} Identify Food</button>
                  </div>
                </div>`
              : ''
          }
        </div>
      `;
    }

    if (activeTab === 'url') {
      return `
        <form id="url-scan-form" class="space-y-4">
          <div>
            <label for="image-url-input" class="block text-label-md mb-1.5">Public Food Image URL (HTTPS)</label>
            <input id="image-url-input" type="url" required placeholder="https://example.com/food.jpg" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
          </div>
          <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">
            ${icon('sparkles', 'w-4 h-4')} Fetch & Identify
          </button>
        </form>
      `;
    }

    if (activeTab === 'barcode') {
      return `
        <div class="space-y-5">
          <div class="rounded-lg bg-black aspect-video max-h-[300px] overflow-hidden relative flex items-center justify-center">
            <video id="barcode-video" autoplay playsinline muted class="w-full h-full object-cover"></video>
            <button type="button" id="start-barcode-cam" class="absolute min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary text-white text-label-lg font-semibold inline-flex items-center gap-2">
              ${icon('barcode', 'w-5 h-5')} Start Barcode Camera
            </button>
          </div>
          <form id="manual-barcode-form" class="flex flex-col sm:flex-row gap-3">
            <input id="manual-barcode-input" type="text" required pattern="[0-9]{6,14}" placeholder="Enter barcode (e.g. 8901063014015)" aria-label="Barcode number" class="flex-1 min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-mono" />
            <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-label-lg font-semibold">Lookup Product</button>
          </form>
        </div>
      `;
    }

    if (activeTab === 'ocr') {
      return `
        <div class="space-y-4">
          <label for="ocr-file-input" class="block border-2 border-dashed border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-6 text-center cursor-pointer hover:border-light-tertiary">
            <p class="font-headline text-title-md">Upload Nutrition Facts Label</p>
            <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">Tesseract.js runs locally in your browser. Review and correct extracted values before analysing.</p>
            <input id="ocr-file-input" type="file" accept="image/*" class="sr-only" />
          </label>
          <div id="ocr-progress" class="hidden text-body-sm text-light-tertiary dark:text-dark-tertiary font-medium"></div>
          ${
            ocrText
              ? `<div class="space-y-3">
                  <label for="ocr-raw-text" class="block text-label-md">Extracted Label Text (Editable)</label>
                  <textarea id="ocr-raw-text" rows="5" class="w-full rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-body-sm">${escapeHtml(ocrText)}</textarea>
                  <button type="button" id="ocr-parse-btn" class="min-h-[44px] px-5 py-2.5 rounded-full bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary text-label-lg font-semibold">Extract Nutrients & Review</button>
                </div>`
              : ''
          }
          ${
            ocrParsed
              ? `<form id="ocr-confirm-form" class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-light-outline-variant/50">
                  <div class="col-span-2 sm:col-span-4">
                    <label class="block text-label-sm mb-1">Product / Food Name</label>
                    <input name="foodName" type="text" required value="${escapeHtml(ocrParsed.foodName || 'Packaged Food (OCR)')}" class="w-full min-h-[40px] rounded-DEFAULT border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
                  </div>
                  <div><label class="block text-label-sm mb-1">Calories (kcal)</label><input name="caloriesKcal" type="number" step="0.1" value="${ocrParsed.caloriesKcal ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Protein (g)</label><input name="proteinG" type="number" step="0.1" value="${ocrParsed.proteinG ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Carbs (g)</label><input name="carbsG" type="number" step="0.1" value="${ocrParsed.carbsG ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Fat (g)</label><input name="fatG" type="number" step="0.1" value="${ocrParsed.fatG ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Sugar (g)</label><input name="sugarG" type="number" step="0.1" value="${ocrParsed.sugarG ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Fibre (g)</label><input name="fibreG" type="number" step="0.1" value="${ocrParsed.fibreG ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Sodium (mg)</label><input name="sodiumMg" type="number" step="0.1" value="${ocrParsed.sodiumMg ?? ''}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div><label class="block text-label-sm mb-1">Serving (g)</label><input name="servingGrams" type="number" step="1" value="${ocrParsed.servingGrams ?? 100}" class="w-full min-h-[40px] rounded-DEFAULT font-mono" /></div>
                  <div class="col-span-2 sm:col-span-4">
                    <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold">Analyse Confirmed Label</button>
                  </div>
                </form>`
              : ''
          }
        </div>
      `;
    }

    // Manual Search
    return `
      <form id="manual-search-form" class="space-y-4">
        <div class="flex flex-col sm:flex-row gap-3">
          <input id="manual-food-query" type="search" required placeholder="Type food name (e.g., Banana, Idli, Masala Dosa, Ragi)" class="flex-1 min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
          <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold">Search Foods</button>
        </div>
        <div id="manual-search-results" class="space-y-2"></div>
      </form>
    `;
  }

  // One place for the app's portion estimates (mirrors the analysis page).
  const UNIT_TO_GRAMS = { g: 1, ml: 1, piece: 100, cup: 240, tbsp: 15, bowl: 250, serving: 150 };

  function toGrams(quantity, unit) {
    const factor = UNIT_TO_GRAMS[unit] ?? 1;
    return Math.max(1, Math.round(Number(quantity || 0) * factor));
  }

  function itemQuantityPreview(item) {
    const grams = toGrams(item.quantity || 100, item.unit || 'g');
    const unit = item.unit || 'g';
    if (unit === 'g' || unit === 'ml') return `${grams} g counted as the portion`;
    return `${item.quantity || 1} × ${unit} ≈ ${grams} g`;
  }

  function renderConfirmationPanel() {
    return `
      <section aria-labelledby="confirm-food-heading" class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary/40 dark:border-dark-primary/40 p-5 shadow-ambient-lg space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h2 id="confirm-food-heading" class="font-headline text-headline-sm">Confirm Identified Food & Quantity</h2>
            <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Adjust names, add or remove items from a multi-food plate, and set serving quantities.
            </p>
          </div>
          <button type="button" id="add-plate-item-btn" class="min-h-[40px] px-4 py-1.5 rounded-full border border-light-outline-variant text-label-md inline-flex items-center gap-1">
            ${icon('plus', 'w-4 h-4')} Add Item
          </button>
        </div>

        <div class="space-y-3">
          ${detectedItems
            .map(
              (item, idx) => `
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container">
              <div class="sm:col-span-5">
                <label class="block text-label-sm mb-1">Food Name</label>
                <input type="text" data-item-name="${idx}" value="${escapeHtml(item.name)}" class="w-full min-h-[40px] rounded-DEFAULT border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low" />
              </div>
              <div class="sm:col-span-3">
                <label class="block text-label-sm mb-1">Quantity</label>
                <input type="number" min="1" step="1" data-item-qty="${idx}" value="${item.quantity || 100}" class="w-full min-h-[40px] rounded-DEFAULT font-mono tabular-nums" />
              </div>
              <div class="sm:col-span-3">
                <label class="block text-label-sm mb-1">Unit</label>
                <select data-item-unit="${idx}" class="w-full min-h-[40px] rounded-DEFAULT">
                  <option value="g" ${item.unit === 'g' ? 'selected' : ''}>grams (g)</option>
                  <option value="ml" ${item.unit === 'ml' ? 'selected' : ''}>millilitres (ml)</option>
                  <option value="piece" ${item.unit === 'piece' ? 'selected' : ''}>piece(s)</option>
                  <option value="cup" ${item.unit === 'cup' ? 'selected' : ''}>cup(s)</option>
                  <option value="tbsp" ${item.unit === 'tbsp' ? 'selected' : ''}>tablespoon(s)</option>
                  <option value="serving" ${item.unit === 'serving' ? 'selected' : ''}>serving(s)</option>
                </select>
              </div>
              <div class="sm:col-span-1 flex justify-end">
                <button type="button" data-remove-item="${idx}" class="min-h-[40px] min-w-[40px] rounded-full text-concern hover:bg-concern-container flex items-center justify-center" aria-label="Remove item">
                  ${icon('trash', 'w-4 h-4')}
                </button>
              </div>
              <p class="sm:col-span-11 -mt-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant" data-item-preview="${idx}" aria-live="polite">
                ${escapeHtml(itemQuantityPreview(item))}
              </p>
            </div>`
            )
            .join('')}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            <button type="button" id="scan-again-btn" class="min-h-[44px] px-4 py-2 rounded-full border border-light-outline-variant text-label-md inline-flex items-center gap-1.5">
              ${icon('undo', 'w-4 h-4')} Scan Again
            </button>
            <button type="button" id="switch-manual-btn" class="min-h-[44px] px-4 py-2 rounded-full border border-light-outline-variant text-label-md inline-flex items-center gap-1.5">
              ${icon('search', 'w-4 h-4')} Search Manually
            </button>
          </div>
          <button type="button" id="confirm-analyze-btn" class="min-h-[48px] px-7 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">
            ${icon('check-circle', 'w-5 h-5')} Confirm Food & Analyse
          </button>
        </div>
      </section>
    `;
  }

  async function initLiveCamera() {
    const video = root.querySelector('#camera-video');
    const statusBox = root.querySelector('#camera-status');
    if (!video) return;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusBox.innerHTML = `<p class="font-semibold">Camera API unavailable in this browser or context (requires localhost or HTTPS).</p>`;
      statusBox.classList.remove('hidden');
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
      video.srcObject = mediaStream;
    } catch (err) {
      statusBox.innerHTML = `
        ${icon('shield-alert', 'w-8 h-8 text-concern')}
        <p class="font-semibold">Camera permission denied or camera unavailable.</p>
        <p class="text-body-sm opacity-80">You can switch to Upload or Manual Search above.</p>
      `;
      statusBox.classList.remove('hidden');
    }
  }

  function bindTabEvents() {
    root.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        capturedPreviewUrl = '';
        capturedBlob = null;
        detectedItems = [];
        setState({ currentAnalysis: null });
        render();
      });
    });

    if (activeTab === 'camera' && !capturedPreviewUrl) {
      initLiveCamera();
    }

    root.querySelector('#switch-cam-btn')?.addEventListener('click', () => {
      facingMode = facingMode === 'environment' ? 'user' : 'environment';
      render();
    });

    root.querySelector('#capture-btn')?.addEventListener('click', () => {
      const video = root.querySelector('#camera-video');
      if (!video || !video.videoWidth) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      canvas.toBlob((blob) => {
        capturedBlob = blob;
        capturedPreviewUrl = URL.createObjectURL(blob);
        render();
      }, 'image/jpeg', 0.85);
    });

    root.querySelector('#retake-btn')?.addEventListener('click', () => {
      capturedBlob = null;
      capturedPreviewUrl = '';
      render();
    });

    root.querySelector('#file-upload-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) {
        showToast('Image must be under 10 MB.', 'error');
        return;
      }
      try {
        capturedBlob = await compressImageFile(file);
        capturedPreviewUrl = URL.createObjectURL(capturedBlob);
        render();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    root.querySelector('#recognize-captured-btn')?.addEventListener('click', async () => {
      if (!capturedBlob) return;
      const btn = root.querySelector('#recognize-captured-btn');
      btn.disabled = true;
      btn.textContent = 'Identifying...';
      try {
        const compressed = await compressImageFile(capturedBlob);
        const profile = getActiveProfile();
        const fd = new FormData();
        fd.append('image', compressed, 'scan.jpg');
        if (profile?.id) fd.append('profileId', String(profile.id));
        const res = await api.recognizeImage(fd);
        const persistedUrl = res.imageUrl || capturedPreviewUrl || null;
        const items = (res.detectedFoods || []).map((f) => ({
          name: f.name,
          brand: f.brand || null,
          isPackaged: Boolean(f.isPackaged),
          imageUrl: persistedUrl,
          quantity: f.suggestedGrams || 100,
          unit: 'g',
          category: f.category,
          uncertainty: f.uncertainty,
        }));
        if (!items.length) {
          showToast('Could not identify food clearly. Please enter manually below.', 'warning');
          detectedItems = [{ name: '', quantity: 100, unit: 'g' }];
        } else {
          detectedItems = items;
          announce(`Identified ${items.map((i) => i.name).join(', ')}. Please confirm before analysis.`);
        }
        render();
      } catch (err) {
        showToast(err.message || 'AI recognition failed. Try manual search.', 'error');
        btn.disabled = false;
        btn.textContent = 'Identify Food';
      }
    });

    root.querySelector('#url-scan-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const imageUrl = root.querySelector('#image-url-input').value.trim();
      const submitBtn = e.target.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Fetching & Identifying...';
      try {
        capturedPreviewUrl = imageUrl;
        const profile = getActiveProfile();
        const res = await api.recognizeUrl(imageUrl, profile?.id);
        const persistedUrl = res.imageUrl || imageUrl;
        const foods = res.detectedFoods || [];
        if (!foods.length) {
          showToast('Could not identify food in that image URL. Enter the food name manually below.', 'warning');
          detectedItems = [{ name: '', quantity: 100, unit: 'g', imageUrl: persistedUrl }];
        } else {
          detectedItems = foods.map((f) => ({
            name: f.name,
            brand: f.brand || null,
            isPackaged: Boolean(f.isPackaged),
            imageUrl: persistedUrl,
            quantity: f.suggestedGrams || 100,
            unit: 'g',
            category: f.category,
            uncertainty: f.uncertainty,
          }));
        }
        render();
      } catch (err) {
        showToast(err.message || 'Could not fetch or identify URL. Try uploading the image or manual search.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Fetch & Identify';
      }
    });

    root.querySelector('#start-barcode-cam')?.addEventListener('click', async () => {
      try {
        const { BrowserMultiFormatReader } = await import('@zxing/library');
        zxingReader = new BrowserMultiFormatReader();
        const videoEl = root.querySelector('#barcode-video');
        root.querySelector('#start-barcode-cam').classList.add('hidden');
        zxingReader.decodeFromVideoDevice(null, videoEl, async (result) => {
          if (result) {
            stopCamera();
            await handleBarcodeLookup(result.getText());
          }
        });
      } catch (err) {
        showToast('Barcode camera unavailable. Enter barcode manually.', 'warning');
      }
    });

    root.querySelector('#manual-barcode-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = root.querySelector('#manual-barcode-input').value.trim();
      await handleBarcodeLookup(code);
    });

    root.querySelector('#ocr-file-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const prog = root.querySelector('#ocr-progress');
      prog.classList.remove('hidden');
      prog.textContent = 'Running local OCR on nutrition label...';
      try {
        const { createWorker } = await import('tesseract.js');
        const worker = await createWorker('eng');
        const { data } = await worker.recognize(file);
        await worker.terminate();
        ocrText = data.text || '';
        prog.classList.add('hidden');
        render();
      } catch (err) {
        prog.textContent = 'OCR failed. Please try a clearer photo.';
      }
    });

    root.querySelector('#ocr-parse-btn')?.addEventListener('click', async () => {
      const raw = root.querySelector('#ocr-raw-text').value;
      try {
        ocrParsed = await api.parseOcrLabel({ rawText: raw });
        render();
      } catch (err) {
        showToast(err.message || 'Could not parse label text.', 'error');
      }
    });

    root.querySelector('#ocr-confirm-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const profile = getActiveProfile();
      try {
        const analysis = await api.analyzeFood({
          profileId: profile?.id,
          foodName: fd.get('foodName'),
          servingGrams: Number(fd.get('servingGrams')) || 100,
          dataSource: 'User-Confirmed OCR',
          isPackaged: true,
          overrideNutrients: {
            caloriesKcal: fd.get('caloriesKcal') ? Number(fd.get('caloriesKcal')) : null,
            proteinG: fd.get('proteinG') ? Number(fd.get('proteinG')) : null,
            carbsG: fd.get('carbsG') ? Number(fd.get('carbsG')) : null,
            fatG: fd.get('fatG') ? Number(fd.get('fatG')) : null,
            sugarG: fd.get('sugarG') ? Number(fd.get('sugarG')) : null,
            fibreG: fd.get('fibreG') ? Number(fd.get('fibreG')) : null,
            sodiumMg: fd.get('sodiumMg') ? Number(fd.get('sodiumMg')) : null,
          },
        });
        setState({ currentAnalysis: analysis });
        navigate('analysis');
      } catch (err) {
        showToast(err.message || 'Analysis failed.', 'error');
      }
    });

    root.querySelector('#manual-search-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = root.querySelector('#manual-food-query').value.trim();
      const box = root.querySelector('#manual-search-results');
      box.innerHTML = '<p class="text-body-sm">Searching...</p>';
      try {
        if (barcodeAbort) barcodeAbort.abort();
        barcodeAbort = new AbortController();
        const res = await api.searchFoods(q, '', 0, barcodeAbort.signal);
        const items = res.items || [];
        if (!items.length) {
          box.innerHTML = '<p class="text-body-sm text-light-on-surface-variant">No matching foods found.</p>';
          return;
        }
        box.innerHTML = items
          .map(
            (f) => `
          <button type="button" data-pick-food="${escapeHtml(f.name)}" data-pick-id="${f.id || ''}" data-pick-packaged="${Boolean(f.packaged)}" data-pick-image="${escapeHtml(f.imageUrl || '')}" data-pick-brand="${escapeHtml(f.brand || '')}" class="w-full text-left p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-primary-container/50 flex items-center justify-between">
            <div>
              <p class="font-semibold text-body-md">${escapeHtml(f.name)}</p>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(f.category || 'Food')} · ${escapeHtml(f.dataSource || 'Database reference')}</p>
            </div>
            <span class="font-mono text-body-sm">${f.caloriesPer100g ?? '—'} kcal/100g</span>
          </button>`
          )
          .join('');
        box.querySelectorAll('[data-pick-food]').forEach((b) => {
          b.addEventListener('click', () => {
            detectedItems = [{
              name: b.dataset.pickFood,
              foodId: b.dataset.pickId || null,
              isPackaged: b.dataset.pickPackaged === 'true',
              imageUrl: b.dataset.pickImage || null,
              brand: b.dataset.pickBrand || null,
              quantity: 100,
              unit: 'g',
            }];
            render();
          });
        });
      } catch (err) {
        if (err.name !== 'AbortError') box.innerHTML = `<p class="text-body-sm text-concern">${escapeHtml(err.message)}</p>`;
      }
    });

    // Confirmation panel events
    root.querySelectorAll('[data-item-name]').forEach((inp) => {
      inp.addEventListener('input', () => {
        detectedItems[Number(inp.dataset.itemName)].name = inp.value;
      });
    });
    const updateItemPreview = (idx) => {
      const el = root.querySelector(`[data-item-preview="${idx}"]`);
      if (!el) return;
      const item = detectedItems[idx];
      el.textContent = itemQuantityPreview(item);
    };
    root.querySelectorAll('[data-item-qty]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const idx = Number(inp.dataset.itemQty);
        detectedItems[idx].quantity = Number(inp.value) || 100;
        updateItemPreview(idx);
      });
    });
    root.querySelectorAll('[data-item-unit]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.itemUnit);
        detectedItems[idx].unit = sel.value;
        updateItemPreview(idx);
      });
    });
    root.querySelectorAll('[data-remove-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        detectedItems.splice(Number(btn.dataset.removeItem), 1);
        render();
      });
    });
    root.querySelector('#add-plate-item-btn')?.addEventListener('click', () => {
      detectedItems.push({ name: '', quantity: 100, unit: 'g' });
      render();
    });
    root.querySelector('#scan-again-btn')?.addEventListener('click', () => {
      detectedItems = [];
      capturedBlob = null;
      capturedPreviewUrl = '';
      render();
    });
    root.querySelector('#switch-manual-btn')?.addEventListener('click', () => {
      activeTab = 'manual';
      render();
    });
    root.querySelector('#confirm-analyze-btn')?.addEventListener('click', async () => {
      const valid = detectedItems.filter((i) => i.name.trim());
      if (!valid.length) {
        showToast('Please enter at least one food name.', 'warning');
        return;
      }
      const profile = getActiveProfile();
      const primary = valid[0];
      try {
        const analysis = await api.analyzeFood({
          profileId: profile?.id,
          foodName: primary.name.trim(),
          foodId: primary.foodId || null,
          isPackaged: Boolean(primary.isPackaged),
          imageUrl: primary.imageUrl || null,
          brand: primary.brand || null,
          servingQuantity: primary.quantity,
          servingUnit: primary.unit,
          servingGrams: toGrams(primary.quantity, primary.unit),
          additionalItems: valid.slice(1).map((i) => ({ ...i, servingGrams: toGrams(i.quantity, i.unit) })),
        });
        setState({ currentAnalysis: analysis });
        navigate('analysis');
      } catch (err) {
        showToast(err.message || 'Analysis failed.', 'error');
      }
    });
  }

  async function handleBarcodeLookup(barcode) {
    const profile = getActiveProfile();
    try {
      const product = await api.lookupBarcode(barcode);
      const analysis = await api.analyzeFood({
        profileId: profile?.id,
        foodName: product.name,
        barcode: product.barcode,
        isPackaged: true,
        servingGrams: product.servingGrams || 100,
      });
      setState({ currentAnalysis: analysis });
      navigate('analysis');
    } catch (err) {
      showToast(err.message || 'Barcode not found in Open Food Facts.', 'error');
    }
  }

  render();
  return () => stopCamera();
}
