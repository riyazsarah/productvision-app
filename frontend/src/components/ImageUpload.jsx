import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import '../styles/ImageUpload.css';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

const ERROR_MESSAGES = {
  FILE_TOO_LARGE: 'File size must be less than 5MB',
  INVALID_TYPE: 'Please upload a valid image (JPG, PNG, GIF, or WebP)',
  UPLOAD_FAILED: 'Upload failed. Please try again.',
  NETWORK_ERROR: 'Network error. Check your connection.',
};

const ImageUpload = ({ onImageUpload, maxSize = MAX_FILE_SIZE }) => {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);

  // Clean up preview URL on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const processFile = useCallback(
    file => {
      // Clear previous errors
      setError(null);

      // Validate file size
      if (file.size > maxSize) {
        setError(ERROR_MESSAGES.FILE_TOO_LARGE);
        return false;
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      // Store file info
      setFileInfo({
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
      });

      // Simulate upload progress
      setIsUploading(true);
      setUploadProgress(0);

      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            setIsUploading(false);
            return 100;
          }
          return prev + 10;
        });
      }, 100);

      // Call parent callback with file
      if (onImageUpload) {
        onImageUpload(file);
      }

      return true;
    },
    [maxSize, onImageUpload]
  );

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      // Handle rejected files
      if (rejectedFiles && rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors[0]?.code === 'file-too-large') {
          setError(ERROR_MESSAGES.FILE_TOO_LARGE);
        } else if (rejection.errors[0]?.code === 'file-invalid-type') {
          setError(ERROR_MESSAGES.INVALID_TYPE);
        } else {
          setError(ERROR_MESSAGES.UPLOAD_FAILED);
        }
        return;
      }

      // Process accepted file
      if (acceptedFiles && acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        processFile(file);
      }
    },
    [processFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'image/webp': ['.webp'],
    },
    maxSize,
    multiple: false,
    noClick: false,
    noKeyboard: false,
  });

  const handleRemoveImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    setFileInfo(null);
    setError(null);
    setUploadProgress(0);
    setIsUploading(false);
  };

  const formatFileSize = bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="upload-container" data-testid="upload-container">
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''} ${error ? 'error' : ''}`}
        data-testid="dropzone"
        role="button"
        tabIndex={0}
        aria-label="Upload image by clicking or dragging and dropping"
      >
        <input
          {...getInputProps()}
          data-testid="file-input"
          aria-label="File input"
        />
        <div className="dropzone-content">
          {isDragActive ? (
            <>
              <svg
                className="upload-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="dropzone-text">Drop image here</p>
            </>
          ) : (
            <>
              <svg
                className="upload-icon"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="dropzone-text">
                Drag and drop an image here, or click to browse
              </p>
              <p className="dropzone-subtext">
                Supports: JPG, PNG, GIF, WebP (Max 5MB)
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <div
          className="error-message"
          data-testid="error-message"
          role="alert"
          aria-live="assertive"
        >
          <svg
            className="error-icon"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </div>
      )}

      {isUploading && (
        <div className="progress-container" data-testid="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${uploadProgress}%` }}
              role="progressbar"
              aria-valuenow={uploadProgress}
              aria-valuemin="0"
              aria-valuemax="100"
            />
          </div>
          <p className="progress-text">{uploadProgress}%</p>
        </div>
      )}

      {preview && !isUploading && (
        <div className="preview-container" data-testid="preview-container">
          <div className="preview-header">
            <h3>Preview</h3>
            <button
              onClick={handleRemoveImage}
              className="remove-button"
              data-testid="remove-button"
              aria-label="Remove image"
              type="button"
            >
              <svg
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <img
            src={preview}
            alt="Preview"
            className="preview-image"
            data-testid="preview-image"
          />
          {fileInfo && (
            <div className="file-info" data-testid="file-info">
              <p>
                <strong>Name:</strong> {fileInfo.name}
              </p>
              <p>
                <strong>Size:</strong> {formatFileSize(fileInfo.size)}
              </p>
              <p>
                <strong>Type:</strong> {fileInfo.type}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
