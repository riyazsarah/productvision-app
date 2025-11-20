# User Story: Results Display Component

## Story ID: US-FE-003
**As a** user
**I want** to see AI-generated descriptions clearly
**So that** I can use them for my intended purpose

## Acceptance Criteria
1. Clear presentation of AI-generated text
2. Model name/version indicator
3. Processing time display
4. Copy-to-clipboard functionality
5. Save/Export options
6. Loading state during analysis
7. Error state for failed requests
8. History of previous results

## Component Structure

```jsx
// ResultsDisplay.jsx
import React, { useState, useEffect } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import {
  CheckCircleIcon,
  ClipboardCopyIcon,
  DownloadIcon,
  ClockIcon
} from '@heroicons/react/outline';

const ResultsDisplay = ({
  result,
  isLoading,
  error,
  onRetry
}) => {
  const [copied, setCopied] = useState(false);
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (result) {
      setResults(prev => [result, ...prev].slice(0, 10)); // Keep last 10
    }
  }, [result]);

  const exportResults = (format) => {
    switch(format) {
      case 'json':
        downloadJSON(results);
        break;
      case 'csv':
        downloadCSV(results);
        break;
      case 'txt':
        downloadTXT(result.description);
        break;
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  if (!result) {
    return <EmptyState />;
  }

  return (
    <div className="results-container">
      <div className="results-header">
        <h3>AI Generated Description</h3>
        <div className="result-metadata">
          <span className="model-info">
            Model: {result.model_used} v{result.model_version}
          </span>
          <span className="timing-info">
            <ClockIcon className="icon" />
            {result.processing_time}s
          </span>
        </div>
      </div>

      <div className="result-content">
        <div className="description-box">
          {result.description}
        </div>

        <div className="result-actions">
          <CopyToClipboard
            text={result.description}
            onCopy={() => setCopied(true)}
          >
            <button className="action-btn">
              {copied ? <CheckCircleIcon /> : <ClipboardCopyIcon />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </CopyToClipboard>

          <div className="export-dropdown">
            <button className="action-btn">
              <DownloadIcon />
              Export
            </button>
            <div className="dropdown-content">
              <button onClick={() => exportResults('json')}>JSON</button>
              <button onClick={() => exportResults('csv')}>CSV</button>
              <button onClick={() => exportResults('txt')}>Text</button>
            </div>
          </div>
        </div>
      </div>

      {results.length > 1 && (
        <ResultHistory results={results} />
      )}
    </div>
  );
};

// Loading State Component
const LoadingState = () => (
  <div className="loading-state">
    <div className="spinner"></div>
    <p>Analyzing image...</p>
    <div className="progress-bar">
      <div className="progress-fill"></div>
    </div>
  </div>
);

// Error State Component
const ErrorState = ({ error, onRetry }) => (
  <div className="error-state">
    <div className="error-icon">⚠️</div>
    <h3>Analysis Failed</h3>
    <p>{error.message}</p>
    <button onClick={onRetry} className="retry-btn">
      Try Again
    </button>
  </div>
);
```

## Test Cases

### Test Case 1: Successful Result Display
**ID**: TC-FE-003-01
**Precondition**: Analysis completed successfully
**Steps**:
1. Verify description text displayed
2. Check model info visible
3. Verify processing time shown
4. Confirm text is readable
5. Check for proper formatting

**Expected Result**: Results displayed clearly with metadata

### Test Case 2: Copy to Clipboard
**ID**: TC-FE-003-02
**Precondition**: Result displayed
**Steps**:
1. Click Copy button
2. Verify button shows "Copied!" state
3. Paste in text editor
4. Verify text matches displayed result
5. Click again after timeout

**Expected Result**: Copy function works reliably

### Test Case 3: Export Functionality
**ID**: TC-FE-003-03
**Precondition**: Result displayed
**Steps**:
1. Click Export button
2. Select JSON format
3. Verify file downloads
4. Check file content is valid JSON
5. Repeat for CSV and TXT

**Expected Result**: All export formats work correctly

### Test Case 4: Loading State
**ID**: TC-FE-003-04
**Precondition**: Analysis in progress
**Steps**:
1. Trigger analysis
2. Verify loading spinner appears
3. Check progress bar animation
4. Verify message displayed
5. Ensure UI is disabled

**Expected Result**: Clear loading feedback provided

### Test Case 5: Error Handling
**ID**: TC-FE-003-05
**Precondition**: API error occurs
**Steps**:
1. Trigger network error
2. Verify error message displayed
3. Check retry button appears
4. Click retry
5. Verify new attempt made

**Expected Result**: Errors handled gracefully with recovery option

### Test Case 6: Result History
**ID**: TC-FE-003-06
**Precondition**: Multiple analyses completed
**Steps**:
1. Complete first analysis
2. Complete second analysis
3. Verify history shows both
4. Check newest first
5. Verify max 10 items

**Expected Result**: History maintains recent results

### Test Case 7: Long Text Display
**ID**: TC-FE-003-07
**Precondition**: Long description returned
**Steps**:
1. Analyze complex image
2. Receive long description
3. Verify text wraps properly
4. Check scrolling if needed
5. Ensure all text accessible

**Expected Result**: Long text handled properly

### Test Case 8: Mobile Responsiveness
**ID**: TC-FE-003-08
**Precondition**: Mobile device
**Steps**:
1. View results on mobile
2. Check text readable
3. Verify buttons accessible
4. Test copy function
5. Check export works

**Expected Result**: Full functionality on mobile

## Styling
```css
.results-container {
  margin-top: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e0e0e0;
}

.result-metadata {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #666;
}

.description-box {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 4px;
  line-height: 1.6;
  font-size: 1rem;
  min-height: 100px;
  max-height: 400px;
  overflow-y: auto;
}

.result-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background: #f5f5f5;
  border-color: #4A90E2;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: 3rem;
}

.spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #4A90E2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.progress-bar {
  width: 200px;
  height: 4px;
  background: #e0e0e0;
  border-radius: 2px;
  margin: 1rem auto;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #4A90E2;
  animation: progress 2s ease-in-out;
}

@keyframes progress {
  0% { width: 0%; }
  100% { width: 90%; }
}

/* Error State */
.error-state {
  text-align: center;
  padding: 2rem;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.retry-btn {
  margin-top: 1rem;
  padding: 0.5rem 1.5rem;
  background: #4A90E2;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.retry-btn:hover {
  background: #357ABD;
}
```

## Performance Optimization
```jsx
// Memoization for expensive operations
import { useMemo, useCallback } from 'react';

const OptimizedResults = React.memo(({ result }) => {
  const formattedResult = useMemo(() => {
    // Format result for display
    return formatDescription(result);
  }, [result]);

  const handleExport = useCallback((format) => {
    // Export logic
  }, [result]);

  return (
    // Component JSX
  );
});

// Virtualization for history
import { FixedSizeList } from 'react-window';

const ResultHistory = ({ results }) => (
  <FixedSizeList
    height={300}
    itemCount={results.length}
    itemSize={100}
  >
    {({ index, style }) => (
      <div style={style}>
        {results[index].description.substring(0, 100)}...
      </div>
    )}
  </FixedSizeList>
);
```

## Definition of Done
- [ ] Component displays results clearly
- [ ] Copy functionality works
- [ ] Export features implemented
- [ ] Loading states smooth
- [ ] Error handling complete
- [ ] History feature working
- [ ] Mobile responsive
- [ ] Accessibility compliant
- [ ] Performance optimized
- [ ] Tests passing