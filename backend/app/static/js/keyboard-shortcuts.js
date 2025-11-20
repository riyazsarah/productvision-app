/**
 * Keyboard Shortcuts Handler
 * Implements US-FE-002 & US-FE-004 keyboard navigation requirements
 */

const KeyboardShortcuts = {
    shortcuts: {
        'ctrl+enter': () => {
            // Trigger analyze if button is enabled
            const analyzeBtn = document.getElementById('analyze-btn');
            if (analyzeBtn && !analyzeBtn.disabled) {
                analyzeBtn.click();
            }
        },
        'escape': () => {
            // Clear prompt
            const clearBtn = document.getElementById('clear-prompt');
            if (clearBtn && !clearBtn.classList.contains('hidden')) {
                clearBtn.click();
            }
            // Close shortcuts modal if open
            const modal = document.getElementById('shortcuts-modal');
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
            }
        },
        'alt+u': (e) => {
            e.preventDefault();
            // Focus upload dropzone
            const dropzone = document.getElementById('dropzone');
            if (dropzone) dropzone.focus();
        },
        'alt+p': (e) => {
            e.preventDefault();
            // Focus prompt textarea
            const prompt = document.getElementById('prompt');
            if (prompt) prompt.focus();
        },
        '?': (e) => {
            // Show shortcuts modal (only if not in input)
            if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
                e.preventDefault();
                const modal = document.getElementById('shortcuts-modal');
                if (modal) {
                    modal.classList.toggle('hidden');
                }
            }
        }
    },

    init() {
        document.addEventListener('keydown', (e) => {
            const key = this.getKeyCombo(e);
            const handler = this.shortcuts[key];
            
            if (handler) {
                handler(e);
            }
        });

        // Setup modal close button
        const closeBtn = document.getElementById('close-shortcuts');
        const modal = document.getElementById('shortcuts-modal');
        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.add('hidden');
            });
        }

        // Keyboard navigation for preset buttons
        this.setupPresetNavigation();
    },

    getKeyCombo(e) {
        const parts = [];
        if (e.ctrlKey || e.metaKey) parts.push('ctrl');
        if (e.altKey) parts.push('alt');
        if (e.shiftKey) parts.push('shift');
        
        const key = e.key.toLowerCase();
        if (key !== 'control' && key !== 'alt' && key !== 'shift' && key !== 'meta') {
            parts.push(key);
        }
        
        return parts.join('+');
    },

    setupPresetNavigation() {
        const presetBtns = document.querySelectorAll('.preset-btn');
        presetBtns.forEach((btn, index) => {
            btn.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextIndex = (index + 1) % presetBtns.length;
                    presetBtns[nextIndex].focus();
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prevIndex = (index - 1 + presetBtns.length) % presetBtns.length;
                    presetBtns[prevIndex].focus();
                } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    btn.click();
                }
            });
        });

        // Dropzone keyboard support
        const dropzone = document.getElementById('dropzone');
        if (dropzone) {
            dropzone.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    document.getElementById('file-input').click();
                }
            });
        }
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => KeyboardShortcuts.init());
} else {
    KeyboardShortcuts.init();
}

window.KeyboardShortcuts = KeyboardShortcuts;

