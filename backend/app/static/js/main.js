// Main JavaScript file - Loaded on all pages
console.log('ProductVision Frontend Loaded');

// Add shortcuts help button functionality
document.addEventListener('DOMContentLoaded', () => {
    const shortcutsBtn = document.getElementById('shortcuts-help-btn');
    const shortcutsModal = document.getElementById('shortcuts-modal');
    
    if (shortcutsBtn && shortcutsModal) {
        shortcutsBtn.addEventListener('click', () => {
            shortcutsModal.classList.toggle('hidden');
        });
    }
});
