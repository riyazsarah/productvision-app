# User Story: Prompt Input Interface

## Story ID: US-FE-002
**As a** user
**I want** to provide custom prompts or use preset options
**So that** I can get specific types of descriptions for my images

## Acceptance Criteria
1. Text area for custom prompt input
2. Preset prompt buttons for common use cases
3. Character count indicator
4. Clear/reset functionality
5. Prompt validation (min/max length)
6. Keyboard shortcuts support
7. Auto-save draft prompts

## UI Components

### Prompt Input Section
```jsx
// PromptInput.jsx
import React, { useState, useEffect } from 'react';

const PromptInput = ({ onPromptChange, maxLength = 500 }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(null);

  const presetPrompts = [
    {
      id: 'detail',
      label: 'Describe in Detail',
      prompt: 'Provide a comprehensive description of this image, including all visible elements, colors, composition, and any notable features.'
    },
    {
      id: 'objects',
      label: 'Identify Objects',
      prompt: 'List and describe all objects visible in this image.'
    },
    {
      id: 'ecommerce',
      label: 'E-commerce Description',
      prompt: 'Create a product description suitable for an e-commerce listing, highlighting key features and benefits.'
    },
    {
      id: 'accessibility',
      label: 'Alt Text',
      prompt: 'Generate concise alt text for this image suitable for screen readers and accessibility purposes.'
    }
  ];

  const handlePresetClick = (preset) => {
    setPrompt(preset.prompt);
    setSelectedPreset(preset.id);
    onPromptChange(preset.prompt);
  };

  const handleCustomInput = (e) => {
    const value = e.target.value;
    if (value.length <= maxLength) {
      setPrompt(value);
      setSelectedPreset(null);
      onPromptChange(value);
    }
  };

  return (
    <div className="prompt-input-container">
      <h3>Prompt Input</h3>

      <div className="preset-buttons">
        {presetPrompts.map(preset => (
          <button
            key={preset.id}
            className={`preset-btn ${selectedPreset === preset.id ? 'active' : ''}`}
            onClick={() => handlePresetClick(preset)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="custom-input">
        <textarea
          value={prompt}
          onChange={handleCustomInput}
          placeholder="Enter your prompt here, or select a preset..."
          rows={4}
          className="prompt-textarea"
        />
        <div className="input-footer">
          <span className="char-count">
            {prompt.length}/{maxLength} characters
          </span>
          <button
            className="clear-btn"
            onClick={() => {
              setPrompt('');
              setSelectedPreset(null);
              onPromptChange('');
            }}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};
```

## Test Cases

### Test Case 1: Custom Prompt Input
**ID**: TC-FE-002-01
**Precondition**: Component rendered
**Steps**:
1. Type custom prompt in textarea
2. Verify character count updates
3. Continue typing until limit
4. Try exceeding character limit
5. Verify input is restricted at limit

**Expected Result**: Custom input works with character limit enforced

### Test Case 2: Preset Prompt Selection
**ID**: TC-FE-002-02
**Precondition**: Component rendered
**Steps**:
1. Click "Describe in Detail" button
2. Verify textarea populates with preset text
3. Verify button shows active state
4. Click different preset
5. Verify prompt updates

**Expected Result**: Preset prompts work correctly

### Test Case 3: Clear Functionality
**ID**: TC-FE-002-03
**Precondition**: Prompt entered
**Steps**:
1. Enter custom text
2. Click Clear button
3. Verify textarea empties
4. Select preset, then Clear
5. Verify preset deselected

**Expected Result**: Clear button resets all input

### Test Case 4: Character Count
**ID**: TC-FE-002-04
**Precondition**: Component rendered
**Steps**:
1. Type 10 characters
2. Verify count shows 10/500
3. Paste long text
4. Verify count updates correctly
5. Delete characters
6. Verify count decreases

**Expected Result**: Character count accurate in real-time

### Test Case 5: Switching Between Preset and Custom
**ID**: TC-FE-002-05
**Precondition**: Component rendered
**Steps**:
1. Select preset prompt
2. Edit the preset text
3. Verify preset button deselects
4. Select preset again
5. Verify original preset text restored

**Expected Result**: Smooth transition between modes

### Test Case 6: Keyboard Navigation
**ID**: TC-FE-002-06
**Precondition**: Component rendered
**Steps**:
1. Tab to preset buttons
2. Use arrow keys to navigate
3. Press Enter to select
4. Tab to textarea
5. Verify all controls accessible

**Expected Result**: Full keyboard accessibility

### Test Case 7: Copy/Paste Operations
**ID**: TC-FE-002-07
**Precondition**: Component rendered
**Steps**:
1. Paste text into textarea
2. Verify formatting preserved
3. Copy text from textarea
4. Paste elsewhere
5. Verify text intact

**Expected Result**: Copy/paste works normally

### Test Case 8: Input Validation
**ID**: TC-FE-002-08
**Precondition**: Component rendered
**Steps**:
1. Try submitting empty prompt
2. Verify validation message
3. Enter single character
4. Try special characters
5. Try emoji

**Expected Result**: Appropriate validation for edge cases

## Styling Requirements
```css
.prompt-input-container {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.preset-buttons {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.preset-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.preset-btn:hover {
  background: #f5f5f5;
  border-color: #4A90E2;
}

.preset-btn.active {
  background: #4A90E2;
  color: white;
  border-color: #4A90E2;
}

.prompt-textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  resize: vertical;
  min-height: 100px;
}

.prompt-textarea:focus {
  outline: none;
  border-color: #4A90E2;
  box-shadow: 0 0 0 2px rgba(74,144,226,0.2);
}

.input-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
}

.char-count {
  color: #666;
  font-size: 0.875rem;
}

.clear-btn {
  padding: 0.25rem 0.75rem;
  background: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.clear-btn:hover {
  background: #e0e0e0;
}
```

## Advanced Features (Optional)
```jsx
// Advanced features
const AdvancedPromptFeatures = () => {
  // Prompt history
  const [promptHistory, setPromptHistory] = useState([]);

  // Auto-save drafts
  useEffect(() => {
    const draft = localStorage.getItem('promptDraft');
    if (draft) setPrompt(draft);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('promptDraft', prompt);
    }, 1000);
    return () => clearTimeout(timer);
  }, [prompt]);

  // Prompt templates
  const templates = {
    medical: 'Describe this medical image focusing on...',
    technical: 'Provide technical analysis of...',
    artistic: 'Describe the artistic elements...'
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey && e.key === 'Enter') {
        // Submit prompt
      }
      if (e.ctrlKey && e.key === 'l') {
        // Clear prompt
      }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
};
```

## Definition of Done
- [ ] Component fully functional
- [ ] All preset prompts working
- [ ] Character count accurate
- [ ] Clear button functional
- [ ] Input validation implemented
- [ ] Keyboard navigation works
- [ ] Mobile responsive
- [ ] Accessibility compliant
- [ ] Unit tests passing
- [ ] Integration with parent component