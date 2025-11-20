import React from 'react';
import ImageUpload from './components/ImageUpload';
import './styles/App.css';

function App() {
  const handleImageUpload = file => {
    console.log('Image uploaded:', file);
    // This will be connected to backend API in US-FE-004
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>ProductVision</h1>
        <p>AI-Powered Image Analysis</p>
      </header>
      <main className="app-main">
        <ImageUpload onImageUpload={handleImageUpload} />
      </main>
    </div>
  );
}

export default App;
