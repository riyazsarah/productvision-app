/**
 * Model Selector Component
 * Fetches and displays available Ollama models
 */

let selectedModel = localStorage.getItem('selectedModel') || 'llava';
let availableModels = [];

const ModelSelector = {
    async init() {
        await this.fetchModels();
        this.setupEventListeners();
        this.updateUI();
    },

    async fetchModels() {
        try {
            const response = await fetch('/api/models');
            const data = await response.json();
            
            if (data.status === 'success') {
                availableModels = data.data.models;
                this.renderModelList();
            } else {
                console.error('Failed to fetch models');
                Toast.error('Failed to load available models');
            }
        } catch (error) {
            console.error('Error fetching models:', error);
            Toast.error('Could not connect to model service');
            // Fallback to default
            availableModels = ['llava:latest'];
            this.renderModelList();
        }
    },

    renderModelList() {
        const modelList = document.getElementById('model-list');
        if (!modelList) return;

        if (availableModels.length === 0) {
            modelList.innerHTML = '<div class="px-3 py-2 text-xs text-gray-500 text-center">No models available</div>';
            return;
        }

        modelList.innerHTML = availableModels.map(model => {
            const isSelected = model === selectedModel || model.includes(selectedModel);
            return `
                <button class="model-option block w-full text-left px-4 py-2 text-xs hover:bg-gray-50 transition-colors ${isSelected ? 'bg-brand-50 text-brand-700 font-medium' : 'text-gray-700'}" 
                        data-model="${model}"
                        role="menuitem">
                    <div class="flex items-center justify-between">
                        <span>${model}</span>
                        ${isSelected ? '<svg class="w-4 h-4 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>' : ''}
                    </div>
                </button>
            `;
        }).join('');

        // Add click handlers to model options
        document.querySelectorAll('.model-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const model = e.currentTarget.dataset.model;
                this.selectModel(model);
            });
        });
    },

    selectModel(model) {
        selectedModel = model;
        localStorage.setItem('selectedModel', model);
        this.updateUI();
        this.renderModelList(); // Re-render to show checkmark
        
        // Close dropdown
        const dropdown = document.getElementById('model-dropdown');
        const selectorBtn = document.getElementById('model-selector-btn');
        if (dropdown) dropdown.classList.add('hidden');
        if (selectorBtn) selectorBtn.setAttribute('aria-expanded', 'false');
        
        Toast.success(`Model changed to ${model.replace(':latest', '')}`);
    },

    updateUI() {
        const selectedModelName = document.getElementById('selected-model-name');
        if (selectedModelName) {
            // Display short name (remove :latest suffix for cleaner UI)
            const displayName = selectedModel.replace(':latest', '');
            selectedModelName.textContent = displayName;
        }

        // Update navbar model display
        const navbarModelBtn = document.querySelector('nav button[aria-label="Select AI model"] span:not(.hidden)');
        if (navbarModelBtn) {
            navbarModelBtn.textContent = selectedModel.replace(':latest', '');
        }
    },

    setupEventListeners() {
        const selectorBtn = document.getElementById('model-selector-btn');
        const dropdown = document.getElementById('model-dropdown');
        
        if (selectorBtn && dropdown) {
            selectorBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isExpanded = selectorBtn.getAttribute('aria-expanded') === 'true';
                
                // Toggle dropdown visibility
                if (isExpanded) {
                    dropdown.classList.add('hidden');
                    selectorBtn.setAttribute('aria-expanded', 'false');
                } else {
                    dropdown.classList.remove('hidden');
                    selectorBtn.setAttribute('aria-expanded', 'true');
                }
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            const selectorBtn = document.getElementById('model-selector-btn');
            const dropdown = document.getElementById('model-dropdown');
            
            if (dropdown && selectorBtn && 
                !dropdown.contains(e.target) && 
                !selectorBtn.contains(e.target)) {
                dropdown.classList.add('hidden');
                selectorBtn.setAttribute('aria-expanded', 'false');
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const dropdown = document.getElementById('model-dropdown');
                const selectorBtn = document.getElementById('model-selector-btn');
                if (dropdown && !dropdown.classList.contains('hidden')) {
                    dropdown.classList.add('hidden');
                    if (selectorBtn) {
                        selectorBtn.setAttribute('aria-expanded', 'false');
                        selectorBtn.focus();
                    }
                }
            }
        });
    },

    getSelectedModel() {
        return selectedModel;
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ModelSelector.init());
} else {
    ModelSelector.init();
}

// Make ModelSelector globally available
window.ModelSelector = ModelSelector;

