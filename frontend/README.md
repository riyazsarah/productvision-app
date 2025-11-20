# ProductVision Frontend

Modern React application for AI-powered image analysis with an intuitive drag-and-drop interface.

## Overview

The ProductVision frontend provides a user-friendly interface for uploading images, entering custom prompts, and viewing AI-generated descriptions. Built with React 18 and modern web technologies, it offers a responsive, accessible experience across all devices.

## Features

- Drag-and-drop image upload with preview
- Custom prompt input with preset templates
- Real-time results display
- Copy-to-clipboard functionality
- Export to JSON, CSV, and TXT formats
- Analysis history tracking
- Dark mode support
- Responsive design (mobile, tablet, desktop)
- WCAG 2.1 AA accessibility compliant
- Progressive Web App (PWA) ready

## Technology Stack

- **Framework**: React 18.2.0
- **Build Tool**: react-scripts 5.0.1
- **Routing**: react-router-dom 6.21.0
- **HTTP Client**: axios 1.6.5
- **State Management**: react-query 3.39.3
- **File Upload**: react-dropzone 14.2.3
- **Styling**: Tailwind CSS 3.4.1, SASS 1.69.7
- **Icons**: @heroicons/react 2.1.1
- **Notifications**: react-hot-toast 2.4.1
- **Testing**: @testing-library/react, jest
- **Code Quality**: ESLint, Prettier, husky

## Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:8000 (or configured URL)

## Quick Start

### 1. Install Dependencies

```bash
# Navigate to frontend directory
cd productvision-app/frontend

# Install packages
npm install
```

### 2. Configure Environment

```bash
# Create environment file
cp .env.example .env
```

Edit `.env`:

```bash
# Backend API URL
REACT_APP_API_URL=http://localhost:8000

# Optional: Analytics
REACT_APP_GA_TRACKING_ID=UA-XXXXX

# Optional: Feature flags
REACT_APP_ENABLE_HISTORY=true
REACT_APP_ENABLE_DARK_MODE=true
```

### 3. Start Development Server

```bash
# Start app (runs on http://localhost:3000)
npm start
```

The application will automatically open in your default browser.

## Available Scripts

### Development

```bash
# Start development server
npm start

# Run tests in watch mode
npm test

# Run tests with coverage
npm run test:coverage

# Build for production
npm run build
```

### Code Quality

```bash
# Lint code
npm run lint

# Fix linting issues automatically
npm run lint:fix

# Format code with Prettier
npm run format

# Analyze bundle size
npm run analyze
```

## Project Structure

```
frontend/
├── public/
│   ├── index.html
│   ├── manifest.json          # PWA manifest
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── ImageUpload.jsx    # Drag-drop upload component
│   │   ├── PromptInput.jsx    # Prompt input with presets
│   │   ├── ResultsDisplay.jsx # Results and export
│   │   ├── Header.jsx         # App header
│   │   ├── Footer.jsx         # App footer
│   │   └── LoadingSpinner.jsx # Loading states
│   ├── services/
│   │   └── api.js             # Backend API integration
│   ├── hooks/
│   │   ├── useImageUpload.js  # Upload logic hook
│   │   └── useAnalysis.js     # Analysis logic hook
│   ├── utils/
│   │   ├── validation.js      # Input validation
│   │   └── export.js          # Export utilities
│   ├── styles/
│   │   ├── App.css
│   │   └── components/
│   ├── App.js                 # Main app component
│   ├── App.test.js
│   ├── index.js               # Entry point
│   └── setupTests.js
├── .env.example
├── .gitignore
├── package.json
├── Dockerfile
└── README.md
```

## Component Architecture

### ImageUpload Component

Handles image upload via drag-and-drop or file browser.

**Props:**
- `onImageUpload(imageData)` - Callback when image is selected
- `currentImage` - Currently selected image data
- `maxSize` - Max file size in MB (default: 5)

**Features:**
- Drag-and-drop interface
- File format validation (JPG, PNG, GIF, WebP)
- Size validation with user-friendly errors
- Image preview
- Replace uploaded image

**Usage:**
```jsx
import ImageUpload from './components/ImageUpload';

<ImageUpload
  onImageUpload={handleImageUpload}
  currentImage={state.image}
/>
```

### PromptInput Component

Custom prompt input with preset templates.

**Props:**
- `onPromptChange(prompt)` - Callback when prompt changes
- `currentPrompt` - Current prompt value
- `maxLength` - Max character limit (default: 500)

**Preset Prompts:**
- Describe in Detail
- Identify Objects
- E-commerce Description
- Alt Text (Accessibility)

**Usage:**
```jsx
import PromptInput from './components/PromptInput';

<PromptInput
  onPromptChange={handlePromptChange}
  currentPrompt={state.prompt}
/>
```

### ResultsDisplay Component

Displays AI-generated results with actions.

**Props:**
- `result` - Analysis result object
- `isLoading` - Loading state boolean
- `error` - Error object if failed
- `onRetry()` - Retry callback

**Features:**
- Loading state with spinner
- Error state with retry button
- Copy to clipboard
- Export to JSON, CSV, TXT
- Result history (last 10)

**Usage:**
```jsx
import ResultsDisplay from './components/ResultsDisplay';

<ResultsDisplay
  result={state.result}
  isLoading={state.isLoading}
  error={state.error}
  onRetry={handleRetry}
/>
```

## State Management

The application uses `useReducer` for centralized state management:

```javascript
// State structure
{
  image: null,          // Base64 image data
  prompt: '',           // User prompt
  result: null,         // Analysis result
  isLoading: false,     // Loading state
  error: null,          // Error object
  history: []           // Previous results
}

// Actions
- SET_IMAGE: Update selected image
- SET_PROMPT: Update prompt text
- ANALYSIS_START: Start analysis
- ANALYSIS_SUCCESS: Analysis completed
- ANALYSIS_ERROR: Analysis failed
- RESET: Clear all inputs
```

## API Integration

### API Service (`services/api.js`)

```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Analyze image with prompt
export const analyzeImage = async ({ image, prompt, model }) => {
  const response = await axios.post(`${API_BASE_URL}/api/analyze`, {
    image,
    prompt,
    model: model || 'llava'
  });
  return response.data;
};

// Check backend health
export const checkHealth = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/health`);
  return response.data;
};
```

## User Stories Implementation

This frontend implements the following user stories (see `/tasks/frontend/` for details):

### US-FE-001: Image Upload Component
- Drag-and-drop functionality
- Click-to-browse file selection
- Format validation (JPG, PNG, GIF, WebP)
- Size validation (5MB limit)
- Image preview
- Error handling

### US-FE-002: Prompt Input Interface
- Custom text input with character count
- Preset prompt templates
- Clear/reset functionality
- Input validation
- Keyboard shortcuts

### US-FE-003: Results Display Component
- Clear result presentation
- Model/version info display
- Processing time indicator
- Copy-to-clipboard
- Export functionality (JSON, CSV, TXT)
- Loading and error states
- Result history

### US-FE-004: Main App Integration
- State management with useReducer
- API integration
- Error boundaries
- Responsive layout
- Dark mode support
- PWA capabilities

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- ImageUpload.test.js

# Update snapshots
npm test -- -u
```

### Test Coverage

**Minimum Coverage Requirements** (configured in package.json):
- Branches: 70%
- Functions: 70%
- Lines: 70%
- Statements: 70%

### Writing Tests

```jsx
// Example component test
import { render, screen, fireEvent } from '@testing-library/react';
import ImageUpload from './ImageUpload';

test('renders upload area', () => {
  render(<ImageUpload onImageUpload={jest.fn()} />);
  const uploadElement = screen.getByText(/drag and drop/i);
  expect(uploadElement).toBeInTheDocument();
});

test('accepts valid image file', async () => {
  const handleUpload = jest.fn();
  render(<ImageUpload onImageUpload={handleUpload} />);

  const file = new File(['image'], 'test.png', { type: 'image/png' });
  const input = screen.getByLabelText(/upload/i);

  fireEvent.change(input, { target: { files: [file] } });

  await waitFor(() => {
    expect(handleUpload).toHaveBeenCalledWith(expect.any(String));
  });
});
```

## Styling

### Tailwind CSS

The project uses Tailwind CSS for utility-first styling:

```jsx
<div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
  <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
    Analyze
  </button>
</div>
```

### Custom CSS

Custom styles are in `src/styles/`:

```css
/* Component-specific styles */
.dropzone {
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 3rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.dropzone:hover {
  border-color: #4A90E2;
  background-color: #f8f9fa;
}
```

## Accessibility

### WCAG 2.1 AA Compliance

- Semantic HTML elements
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Color contrast ratios (4.5:1 minimum)
- Screen reader compatibility
- Alt text for images

### Keyboard Shortcuts

- `Tab` - Navigate between elements
- `Enter` - Activate buttons
- `Esc` - Close modals/dropdowns
- `Ctrl+Enter` - Submit form

## Performance Optimization

### Implemented Optimizations

1. **Code Splitting**
   ```jsx
   const ResultsDisplay = lazy(() => import('./components/ResultsDisplay'));
   ```

2. **Memoization**
   ```jsx
   const MemoizedComponent = React.memo(Component);
   ```

3. **Image Optimization**
   - Client-side compression before upload
   - Lazy loading for images
   - WebP format support

4. **Bundle Analysis**
   ```bash
   npm run analyze
   ```

### Performance Targets

- Initial Load: < 3 seconds
- Time to Interactive: < 5 seconds
- First Contentful Paint: < 1.5 seconds
- Lighthouse Score: > 90

## Progressive Web App (PWA)

### Features

- Offline support via Service Worker
- Install prompt for mobile devices
- App-like experience
- Manifest file configured

### Testing PWA

```bash
# Build production app
npm run build

# Serve locally
npx serve -s build

# Test with Lighthouse in Chrome DevTools
```

## Responsive Design

### Breakpoints

```css
/* Mobile first approach */
/* Mobile: < 640px (default) */
/* Tablet: 640px - 1024px */
@media (min-width: 640px) { }

/* Desktop: > 1024px */
@media (min-width: 1024px) { }
```

## Troubleshooting

### Common Issues

**Issue**: CORS errors when calling API
```bash
# Solution: Check REACT_APP_API_URL in .env
# Ensure backend CORS is configured for frontend URL
```

**Issue**: Images not uploading
```bash
# Solution: Check file size (must be < 5MB)
# Verify file format (JPG, PNG, GIF, WebP only)
```

**Issue**: Tests failing
```bash
# Clear Jest cache
npm test -- --clearCache

# Update snapshots if needed
npm test -- -u
```

**Issue**: Build fails
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Docker Deployment

```bash
# Build Docker image
docker build -t productvision-frontend .

# Run container
docker run -p 3000:3000 \
  -e REACT_APP_API_URL=http://api.example.com \
  productvision-frontend

# Or use docker-compose
cd ..
docker-compose up frontend
```

## Production Build

```bash
# Create optimized production build
npm run build

# Test production build locally
npx serve -s build

# Deploy to hosting service
# (Netlify, Vercel, AWS S3, etc.)
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `REACT_APP_API_URL` | Backend API URL | `http://localhost:8000` |
| `REACT_APP_GA_TRACKING_ID` | Google Analytics ID | - |
| `REACT_APP_ENABLE_HISTORY` | Enable result history | `true` |
| `REACT_APP_ENABLE_DARK_MODE` | Enable dark mode | `true` |

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Follow React best practices
2. Use functional components with hooks
3. Write tests for new features
4. Follow ESLint configuration
5. Format code with Prettier
6. Maintain accessibility standards

## Code Style

### ESLint Configuration

```javascript
// Configured in package.json
{
  "extends": ["react-app", "react-app/jest"],
  "rules": {
    "react/prop-types": "off",
    "react-hooks/exhaustive-deps": "warn",
    "no-console": "warn"
  }
}
```

### Prettier Configuration

```javascript
// Configured in package.json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2
}
```

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/your-org/productvision-app/issues)
- User Stories: See `/tasks/frontend/` directory
- Main Documentation: See `/README.md`

## Additional Resources

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [React Testing Library](https://testing-library.com/react)
- [Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
