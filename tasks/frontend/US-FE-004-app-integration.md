# User Story: Main App Integration

## Story ID: US-FE-004
**As a** product owner
**I want** all components integrated into a cohesive application
**So that** users have a seamless experience

## Acceptance Criteria
1. All components work together smoothly
2. State management properly implemented
3. API integration functional
4. Error boundaries in place
5. Responsive layout on all devices
6. Performance optimized
7. Accessibility standards met
8. Progressive Web App capabilities

## Application Architecture

```jsx
// App.jsx - Main Application Component
import React, { useState, useReducer, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import ImageUpload from './components/ImageUpload';
import PromptInput from './components/PromptInput';
import ResultsDisplay from './components/ResultsDisplay';
import Header from './components/Header';
import { analyzeImage } from './services/api';
import './App.css';

const queryClient = new QueryClient();

// State management with useReducer
const initialState = {
  image: null,
  prompt: '',
  result: null,
  isLoading: false,
  error: null,
  history: []
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_IMAGE':
      return { ...state, image: action.payload, result: null };
    case 'SET_PROMPT':
      return { ...state, prompt: action.payload };
    case 'ANALYSIS_START':
      return { ...state, isLoading: true, error: null };
    case 'ANALYSIS_SUCCESS':
      return {
        ...state,
        isLoading: false,
        result: action.payload,
        history: [action.payload, ...state.history].slice(0, 10)
      };
    case 'ANALYSIS_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'RESET':
      return { ...initialState, history: state.history };
    default:
      return state;
  }
}

function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [darkMode, setDarkMode] = useState(false);

  const handleImageUpload = useCallback((imageData) => {
    dispatch({ type: 'SET_IMAGE', payload: imageData });
  }, []);

  const handlePromptChange = useCallback((prompt) => {
    dispatch({ type: 'SET_PROMPT', payload: prompt });
  }, []);

  const handleAnalyze = async () => {
    if (!state.image || !state.prompt) {
      toast.error('Please upload an image and enter a prompt');
      return;
    }

    dispatch({ type: 'ANALYSIS_START' });

    try {
      const result = await analyzeImage({
        image: state.image,
        prompt: state.prompt
      });
      dispatch({ type: 'ANALYSIS_SUCCESS', payload: result });
      toast.success('Analysis complete!');
    } catch (error) {
      dispatch({ type: 'ANALYSIS_ERROR', payload: error });
      toast.error(error.message || 'Analysis failed');
    }
  };

  const handleRetry = () => {
    handleAnalyze();
  };

  const handleReset = () => {
    dispatch({ type: 'RESET' });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`app ${darkMode ? 'dark' : ''}`}>
        <ErrorBoundary>
          <Header
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            modelStatus={state.modelStatus}
          />

          <main className="app-main">
            <div className="app-container">
              <div className="input-section">
                <ImageUpload
                  onImageUpload={handleImageUpload}
                  currentImage={state.image}
                />

                <PromptInput
                  onPromptChange={handlePromptChange}
                  currentPrompt={state.prompt}
                />

                <div className="action-buttons">
                  <button
                    className="analyze-btn primary"
                    onClick={handleAnalyze}
                    disabled={!state.image || !state.prompt || state.isLoading}
                  >
                    {state.isLoading ? 'Analyzing...' : 'Generate Description'}
                  </button>
                  <button
                    className="reset-btn secondary"
                    onClick={handleReset}
                    disabled={state.isLoading}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="results-section">
                <ResultsDisplay
                  result={state.result}
                  isLoading={state.isLoading}
                  error={state.error}
                  onRetry={handleRetry}
                />
              </div>
            </div>
          </main>

          <Footer />
        </ErrorBoundary>
        <Toaster position="top-right" />
      </div>
    </QueryClientProvider>
  );
}

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <h2>Something went wrong</h2>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default App;
```

## Test Cases

### Test Case 1: End-to-End Flow
**ID**: TC-FE-004-01
**Precondition**: Application loaded
**Steps**:
1. Upload an image
2. Enter a prompt
3. Click Generate Description
4. Verify loading state appears
5. Verify result displayed
6. Click Reset
7. Verify form cleared

**Expected Result**: Complete flow works smoothly

### Test Case 2: State Management
**ID**: TC-FE-004-02
**Precondition**: Application loaded
**Steps**:
1. Upload image - verify state updates
2. Change prompt - verify state updates
3. Analyze - verify loading state
4. Complete - verify result in state
5. Check history updated

**Expected Result**: State correctly managed throughout

### Test Case 3: API Integration
**ID**: TC-FE-004-03
**Precondition**: Backend running
**Steps**:
1. Upload valid image
2. Enter prompt
3. Submit for analysis
4. Verify API call made
5. Verify response handled

**Expected Result**: API integration works correctly

### Test Case 4: Error Handling
**ID**: TC-FE-004-04
**Precondition**: Application loaded
**Steps**:
1. Disconnect network
2. Try to analyze image
3. Verify error displayed
4. Reconnect network
5. Retry - verify works

**Expected Result**: Errors handled gracefully

### Test Case 5: Responsive Design
**ID**: TC-FE-004-05
**Precondition**: Application loaded
**Steps**:
1. View on desktop (1920x1080)
2. View on tablet (768x1024)
3. View on mobile (375x667)
4. Check all components visible
5. Verify functionality intact

**Expected Result**: Responsive on all devices

### Test Case 6: Dark Mode
**ID**: TC-FE-004-06
**Precondition**: Application loaded
**Steps**:
1. Toggle dark mode
2. Verify colors change
3. Check contrast ratios
4. Verify preference saved
5. Reload - check persisted

**Expected Result**: Dark mode works properly

### Test Case 7: Performance
**ID**: TC-FE-004-07
**Precondition**: Application loaded
**Steps**:
1. Measure initial load time (< 3s)
2. Upload large image
3. Check memory usage
4. Perform 10 analyses
5. Verify no memory leaks

**Expected Result**: Performance meets requirements

### Test Case 8: Accessibility
**ID**: TC-FE-004-08
**Precondition**: Screen reader enabled
**Steps**:
1. Navigate with keyboard only
2. Use screen reader
3. Check ARIA labels
4. Verify focus indicators
5. Test color contrast

**Expected Result**: Fully accessible

## API Service
```javascript
// services/api.js
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const analyzeImage = async ({ image, prompt, model }) => {
  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image: image, // base64 string
      prompt: prompt,
      model: model || 'default'
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Analysis failed');
  }

  return response.json();
};

export const checkHealth = async () => {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  return response.json();
};
```

## Global Styles
```css
/* App.css */
:root {
  --primary-color: #4A90E2;
  --secondary-color: #7B68EE;
  --background: #f5f5f5;
  --surface: #ffffff;
  --text-primary: #333333;
  --text-secondary: #666666;
  --border: #e0e0e0;
  --error: #f44336;
  --success: #4caf50;
}

.app.dark {
  --background: #1a1a1a;
  --surface: #2d2d2d;
  --text-primary: #ffffff;
  --text-secondary: #b0b0b0;
  --border: #404040;
}

.app {
  min-height: 100vh;
  background: var(--background);
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.app-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.input-section {
  margin-bottom: 2rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.analyze-btn {
  flex: 1;
  padding: 1rem;
  font-size: 1.1rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.analyze-btn.primary {
  background: var(--primary-color);
  color: white;
}

.analyze-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(74,144,226,0.3);
}

.analyze-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive Grid */
@media (min-width: 768px) {
  .app-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
  }
}

@media (max-width: 767px) {
  .app-container {
    padding: 1rem;
  }
}
```

## Performance Optimization
```jsx
// Lazy loading components
const ImageUpload = lazy(() => import('./components/ImageUpload'));
const ResultsDisplay = lazy(() => import('./components/ResultsDisplay'));

// Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js');
  });
}

// Performance monitoring
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric) {
  // Send to analytics endpoint
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

## Definition of Done
- [ ] All components integrated
- [ ] State management working
- [ ] API calls functional
- [ ] Error boundaries implemented
- [ ] Responsive on all devices
- [ ] Performance optimized
- [ ] Accessibility compliant
- [ ] PWA features added
- [ ] Testing complete
- [ ] Documentation written
- [ ] Code review passed
- [ ] Deployed to staging