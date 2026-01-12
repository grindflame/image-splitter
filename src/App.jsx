import React, { useState } from 'react';
import { DropZone } from './components/DropZone';
import { ImageEditor } from './components/ImageEditor';
import { Scissors } from 'lucide-react';

function App() {
  const [file, setFile] = useState(null); // { src: string, name: string }

  const handleImageSelect = (src, name) => {
    setFile({ src, name });
  };

  const handleBack = () => {
    setFile(null);
  };

  return (
    <div className="app-container">
      <div className="app-overlay" />

      {!file ? (
        <>
          <nav className="nav-bar">
            <div className="logo-box">
              <Scissors size={24} color="white" />
            </div>
            <h1 className="app-title">
              Slicer
            </h1>
          </nav>
          <div className="dropplane-container">
            <DropZone onImageSelect={handleImageSelect} />
            <p style={{ marginTop: '2rem', color: '#71717a', fontSize: '0.875rem' }}>
              Process locally. No server upload. Secure & Fast.
            </p>
          </div>
        </>
      ) : (
        <ImageEditor
          imageSrc={file.src}
          filename={file.name}
          onBack={handleBack}
        />
      )}
    </div>
  );
}

export default App;
