/**
 * Main Application Logic
 * Handles image upload, analysis, and results display
 */

// DOM Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const uploadPlaceholder = document.getElementById('upload-placeholder');
const previewContainer = document.getElementById('preview-container');
const imagePreview = document.getElementById('image-preview');
const removeBtn = document.getElementById('remove-image');

const promptInput = document.getElementById('prompt');
const charCount = document.getElementById('char-count');
const clearPromptBtn = document.getElementById('clear-prompt');
const presetBtns = document.querySelectorAll('.preset-btn');
const analyzeBtn = document.getElementById('analyze-btn');

const resultsFeed = document.getElementById('results-feed');
const emptyState = document.getElementById('empty-state');
const loadingCard = document.getElementById('loading-card');
const resultTemplate = document.getElementById('result-card-template');
const errorTemplate = document.getElementById('error-card-template');

const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');

// State
let currentFile = null;
let currentImageBase64 = null;
let currentPrompt = '';
let analysisHistory = JSON.parse(localStorage.getItem('analysisHistory')) || [];
const MAX_PROMPT_LENGTH = 500;

// In-memory thumbnail cache for current session (not persisted)
const thumbnailCache = new Map();

// --- Initialization ---

// Render History on Load
renderHistory();

// Load draft prompt
loadDraftPrompt();

// Drag & Drop
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.add('border-brand-500', 'bg-brand-50'), false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.remove('border-brand-500', 'bg-brand-50'), false);
});

dropzone.addEventListener('drop', handleDrop);
dropzone.addEventListener('click', (e) => {
    if (!e.target.closest('#remove-image')) fileInput.click();
});
fileInput.addEventListener('change', handleFiles);
removeBtn.addEventListener('click', removeImage);

// Prompt Actions
promptInput.addEventListener('input', updatePromptState);
clearPromptBtn.addEventListener('click', clearPrompt);
presetBtns.forEach(btn => btn.addEventListener('click', handlePresetClick));

// Analyze
analyzeBtn.addEventListener('click', analyzeImage);

// --- Functions ---

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) validateAndPreview(files[0]);
}

function handleFiles(e) {
    if (e.target.files.length) validateAndPreview(e.target.files[0]);
}

function validateAndPreview(file) {
    showError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    
    if (!validTypes.includes(file.type)) {
        showError('Invalid file type. Please upload JPG, PNG, GIF, or WebP.');
        Toast.error('Invalid file type');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        showError('File size too large. Maximum size is 5MB.');
        Toast.error('File too large (max 5MB)');
        return;
    }

    currentFile = file;
    const reader = new FileReader();
    reader.onload = function(e) {
        currentImageBase64 = e.target.result;
        imagePreview.src = currentImageBase64;
        uploadPlaceholder.classList.add('hidden');
        previewContainer.classList.remove('hidden');
        updateAnalyzeButtonState();
        Toast.success('Image uploaded successfully');
    }
    reader.readAsDataURL(file);
}

function removeImage(e) {
    if(e) e.stopPropagation();
    currentFile = null;
    currentImageBase64 = null;
    fileInput.value = '';
    imagePreview.src = '';
    uploadPlaceholder.classList.remove('hidden');
    previewContainer.classList.add('hidden');
    showError(null);
    updateAnalyzeButtonState();
    Toast.info('Image removed');
}

function updatePromptState() {
    const length = promptInput.value.length;
    charCount.textContent = `${length} / ${MAX_PROMPT_LENGTH} characters`;
    currentPrompt = promptInput.value;
    
    // Auto-save draft
    localStorage.setItem('promptDraft', currentPrompt);
    
    if (length > 0) {
        clearPromptBtn.classList.remove('hidden');
    } else {
        clearPromptBtn.classList.add('hidden');
    }
    
    // Reset active preset styles
    presetBtns.forEach(btn => {
        if(btn.dataset.prompt === promptInput.value) {
             btn.classList.add('bg-brand-50', 'border-brand-200', 'text-brand-700');
        } else {
             btn.classList.remove('bg-brand-50', 'border-brand-200', 'text-brand-700');
        }
    });
    updateAnalyzeButtonState();
}

function handlePresetClick(e) {
    promptInput.value = e.target.dataset.prompt;
    updatePromptState();
    Toast.info('Preset applied');
}

function clearPrompt() {
    promptInput.value = '';
    updatePromptState();
    localStorage.removeItem('promptDraft');
    Toast.info('Prompt cleared');
}

function loadDraftPrompt() {
    const draft = localStorage.getItem('promptDraft');
    if (draft) {
        promptInput.value = draft;
        updatePromptState();
    }
}

function updateAnalyzeButtonState() {
    analyzeBtn.disabled = !currentFile;
}

function showError(msg) {
    if (msg) {
        errorText.textContent = msg;
        errorMessage.classList.remove('hidden');
    } else {
        errorMessage.classList.add('hidden');
    }
}

// --- Analysis & Feed Logic ---

async function analyzeImage() {
    if (!currentFile) {
        Toast.error('Please upload an image first');
        return;
    }

    // Get selected model
    const selectedModel = window.ModelSelector ? window.ModelSelector.getSelectedModel() : 'llava';

    // Show Loading
    emptyState.classList.add('hidden');
    loadingCard.classList.remove('hidden');
    
    // Update loading card with model name
    const loadingModelName = document.getElementById('loading-model-name');
    if (loadingModelName) {
        loadingModelName.textContent = selectedModel.replace(':latest', '');
    }
    
    // Insert loading card at top
    resultsFeed.insertBefore(loadingCard, resultsFeed.firstChild);
    analyzeBtn.disabled = true;
    
    // Update button text
    const btnText = analyzeBtn.querySelector('span');
    const originalText = btnText.textContent;
    btnText.textContent = 'Analyzing...';

    try {
        const base64Data = currentImageBase64.split(',')[1];

        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                image: base64Data,
                prompt: currentPrompt || "Describe this image in detail.",
                model: selectedModel
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.detail?.error?.message || 'Analysis failed');

        const result = data.data;
        
            // Create Result Object
            const resultItem = {
                description: result.description,
                model: result.model_used,
                timestamp: new Date(),
                processingTime: result.processing_time,
                prompt: currentPrompt
            };

            // Store thumbnail in memory cache (not in localStorage)
            const itemId = Date.now().toString();
            thumbnailCache.set(itemId, currentImageBase64);
            resultItem.id = itemId;

            // Add to History & UI
            addResultToFeed(resultItem, true);
            saveToHistory(resultItem);
        
        Toast.success('Analysis complete!');

    } catch (error) {
        // Show error card in feed
        addErrorToFeed(error.message, () => analyzeImage());
        Toast.error(error.message || 'Analysis failed');
    } finally {
        loadingCard.classList.add('hidden');
        analyzeBtn.disabled = false;
        btnText.textContent = originalText;
    }
}

function addResultToFeed(item, isNew = false) {
    const card = resultTemplate.content.cloneNode(true);
    
    // Populate Data
    card.querySelector('.model-name').textContent = item.model || 'LLaVA v1.6';
    card.querySelector('.time-ago').textContent = isNew ? 'Just now' : timeAgo(new Date(item.timestamp));
    card.querySelector('.processing-time').textContent = item.processingTime ? `${item.processingTime}s` : '';
    card.querySelector('.result-text').textContent = item.description;
    
    // Check for thumbnail in cache (for current session) or from item (legacy)
    const thumbnail = item.id ? thumbnailCache.get(item.id) : item.thumbnail;
    
    if (thumbnail) {
        card.querySelector('.result-thumbnail').src = thumbnail;
        card.querySelector('.result-thumbnail').alt = 'Thumbnail of analyzed image';
    } else {
        // Hide thumbnail container if no image available
        card.querySelector('.result-thumbnail').parentElement.classList.add('hidden');
    }

    // Event Listeners
    const copyBtn = card.querySelector('.copy-btn');
    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(item.description).then(() => {
            const icon = copyBtn.innerHTML;
            copyBtn.innerHTML = `<svg class="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;
            copyBtn.setAttribute('aria-label', 'Copied to clipboard');
            Toast.success('Copied to clipboard');
            setTimeout(() => {
                copyBtn.innerHTML = icon;
                copyBtn.setAttribute('aria-label', 'Copy description to clipboard');
            }, 2000);
        }).catch(() => {
            Toast.error('Failed to copy');
        });
    });
    
    // Export Logic
    card.querySelector('.export-txt').addEventListener('click', () => {
        downloadFile(item.description, 'description.txt', 'text/plain');
        Toast.success('Exported as TXT');
    });
    card.querySelector('.export-json').addEventListener('click', () => {
        downloadFile(JSON.stringify(item, null, 2), 'analysis.json', 'application/json');
        Toast.success('Exported as JSON');
    });
    card.querySelector('.export-csv').addEventListener('click', () => {
        exportToCSV(item);
        Toast.success('Exported as CSV');
    });

    // Insert into Feed
    if (resultsFeed.contains(loadingCard)) {
        resultsFeed.insertBefore(card, loadingCard.nextSibling);
    } else {
        resultsFeed.insertBefore(card, resultsFeed.firstChild);
    }
    
    if (isNew) {
        emptyState.classList.add('hidden');
    }
}

function addErrorToFeed(message, retryCallback) {
    const card = errorTemplate.content.cloneNode(true);
    card.querySelector('.error-message').textContent = message;
    
    const retryBtn = card.querySelector('.retry-btn');
    retryBtn.addEventListener('click', () => {
        // Remove error card
        const errorCard = resultsFeed.querySelector('.error-card');
        if (errorCard) errorCard.remove();
        Toast.info('Retrying analysis...');
        // Retry
        retryCallback();
    });

    // Insert at top
    resultsFeed.insertBefore(card, resultsFeed.firstChild);
    emptyState.classList.add('hidden');
}

function saveToHistory(item) {
    // Create a lightweight version without thumbnail to avoid localStorage quota issues
    const lightweightItem = {
        description: item.description,
        model: item.model,
        timestamp: item.timestamp,
        processingTime: item.processingTime,
        prompt: item.prompt
        // Exclude thumbnail to save space
    };
    
    analysisHistory.unshift(lightweightItem);
    if (analysisHistory.length > 5) analysisHistory.pop(); // Reduced from 10 to 5
    
    try {
        localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
    } catch (e) {
        // If still quota exceeded, clear old history and try again
        console.warn('localStorage quota exceeded, clearing old history');
        analysisHistory = [lightweightItem];
        try {
            localStorage.setItem('analysisHistory', JSON.stringify(analysisHistory));
        } catch (e2) {
            console.error('Failed to save to localStorage:', e2);
            // Continue without saving - app still works
        }
    }
}

function renderHistory() {
    if (analysisHistory.length > 0) {
        emptyState.classList.add('hidden');
        // Render history items (oldest first so they stack correctly)
        for (let i = analysisHistory.length - 1; i >= 0; i--) {
            // History items don't have thumbnails (to save space)
            addResultToFeed(analysisHistory[i], false);
        }
    }
}

// Clear old history if needed (utility function)
function clearHistory() {
    if (confirm('Clear all analysis history?')) {
        analysisHistory = [];
        localStorage.removeItem('analysisHistory');
        // Remove all result cards from feed
        document.querySelectorAll('.result-card').forEach(card => card.remove());
        emptyState.classList.remove('hidden');
        Toast.info('History cleared');
    }
}

// --- Export Functions ---

function exportToCSV(item) {
    const csvContent = [
        ['Timestamp', 'Model', 'Processing Time', 'Prompt', 'Description'],
        [
            new Date(item.timestamp).toISOString(),
            item.model,
            item.processingTime + 's',
            `"${(item.prompt || '').replace(/"/g, '""')}"`,
            `"${item.description.replace(/"/g, '""')}"`
        ]
    ].map(row => row.join(',')).join('\n');
    
    downloadFile(csvContent, 'analysis.csv', 'text/csv');
}

function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// --- Utils ---

function timeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
}

// Make functions globally available for debugging
window.app = {
    analyzeImage,
    removeImage,
    clearPrompt,
    clearHistory,
    state: () => ({
        currentFile,
        currentPrompt,
        historyCount: analysisHistory.length
    })
};

console.log('ProductVision App Loaded - Press ? for keyboard shortcuts');
console.log('Tip: Use window.app.clearHistory() to clear analysis history if needed');

