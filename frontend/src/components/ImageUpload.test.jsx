import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ImageUpload from './ImageUpload';

// Mock URL.createObjectURL and URL.revokeObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

const createMockFile = (name, size, type) => {
  const file = new File(['a'.repeat(size)], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('ImageUpload Component', () => {
  let mockOnImageUpload;

  beforeEach(() => {
    mockOnImageUpload = jest.fn();
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const uploadFile = async (input, file) => {
    await userEvent.upload(input, file);
    // Fast-forward time to complete the upload progress
    act(() => {
      jest.advanceTimersByTime(1100); // > 1000ms needed for interval
    });
  };

  describe('TC-FE-001-01: Initial Render', () => {
    it('should render upload container', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      expect(screen.getByTestId('upload-container')).toBeInTheDocument();
    });

    it('should render dropzone with correct text', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      expect(
        screen.getByText(/Drag and drop an image here, or click to browse/i)
      ).toBeInTheDocument();
    });

    it('should show supported formats in subtext', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      expect(
        screen.getByText(/Supports: JPG, PNG, GIF, WebP \(Max 5MB\)/i)
      ).toBeInTheDocument();
    });

    it('should have accessible file input', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      expect(input).toHaveAttribute('aria-label', 'File input');
    });

    it('should have accessible dropzone', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const dropzone = screen.getByTestId('dropzone');
      expect(dropzone).toHaveAttribute('role', 'button');
      expect(dropzone).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('TC-FE-001-02: File Upload via Click', () => {
    it('should accept valid image file', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024 * 1024, 'image/jpeg');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
    });

    it('should show preview after upload', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.png', 1024 * 1024, 'image/png');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByTestId('preview-container')).toBeInTheDocument();
      });
    });

    it('should display file info after upload', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 2 * 1024 * 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByTestId('file-info')).toBeInTheDocument();
        expect(screen.getByText(/test.jpg/i)).toBeInTheDocument();
        expect(screen.getByText(/2 MB/i)).toBeInTheDocument();
      });
    });
  });

  describe('TC-FE-001-03: File Type Validation', () => {
    it('should accept JPG files', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });

    it('should accept PNG files', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.png', 1024, 'image/png');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });

    it('should accept GIF files', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.gif', 1024, 'image/gif');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
    });

    it('should accept WebP files', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.webp', 1024, 'image/webp');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
    });
  });

  describe('TC-FE-001-04: File Size Validation', () => {
    it('should accept 4MB file', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 4 * 1024 * 1024, 'image/jpeg');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });

    it('should accept 5MB file', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 5 * 1024 * 1024, 'image/jpeg');

      await uploadFile(input, file);

      expect(mockOnImageUpload).toHaveBeenCalledWith(file);
    });

    it('should reject 6MB file with error message', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 6 * 1024 * 1024, 'image/jpeg');

      // For error cases (synchronous validation), we don't need to advance timers for upload
      await userEvent.upload(input, file);

      const errorMessage = screen.getByTestId('error-message');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage).toHaveTextContent(
        'File size must be less than 5MB'
      );
    });

    it('should not call onImageUpload for oversized file', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 6 * 1024 * 1024, 'image/jpeg');

      await userEvent.upload(input, file);

      expect(mockOnImageUpload).not.toHaveBeenCalled();
    });

    it('should respect custom maxSize prop', async () => {
      const customMaxSize = 2 * 1024 * 1024;
      render(
        <ImageUpload
          onImageUpload={mockOnImageUpload}
          maxSize={customMaxSize}
        />
      );
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 3 * 1024 * 1024, 'image/jpeg');

      await userEvent.upload(input, file);

      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });
  });

  describe('TC-FE-001-05: Image Preview', () => {
    it('should display preview image', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        const previewImage = screen.getByTestId('preview-image');
        expect(previewImage).toBeInTheDocument();
        expect(previewImage).toHaveAttribute('alt', 'Preview');
      });
    });

    it('should show preview header with title', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByText('Preview')).toBeInTheDocument();
      });
    });

    it('should format file size correctly for bytes', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 500, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByText(/500 Bytes/i)).toBeInTheDocument();
      });
    });

    it('should format file size correctly for KB', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByText(/1 KB/i)).toBeInTheDocument();
      });
    });

    it('should format file size correctly for MB', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 2 * 1024 * 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByText(/2 MB/i)).toBeInTheDocument();
      });
    });
  });

  describe('TC-FE-001-06: Replace Image', () => {
    it('should replace first image with second image', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file1 = createMockFile('first.jpg', 1024, 'image/jpeg');
      const file2 = createMockFile('second.png', 2048, 'image/png');

      await uploadFile(input, file1);
      await waitFor(() => {
        expect(screen.getByText(/first.jpg/i)).toBeInTheDocument();
      });

      await uploadFile(input, file2);
      await waitFor(() => {
        expect(screen.getByText(/second.png/i)).toBeInTheDocument();
        expect(screen.queryByText(/first.jpg/i)).not.toBeInTheDocument();
      });
    });

    it('should call onImageUpload for both files', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file1 = createMockFile('first.jpg', 1024, 'image/jpeg');
      const file2 = createMockFile('second.jpg', 2048, 'image/jpeg');

      await uploadFile(input, file1);
      await uploadFile(input, file2);

      expect(mockOnImageUpload).toHaveBeenCalledTimes(2);
      expect(mockOnImageUpload).toHaveBeenNthCalledWith(1, file1);
      expect(mockOnImageUpload).toHaveBeenNthCalledWith(2, file2);
    });

    it('should remove image when remove button clicked', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);
      await waitFor(() => {
        expect(screen.getByTestId('preview-container')).toBeInTheDocument();
      });

      const removeButton = screen.getByTestId('remove-button');
      fireEvent.click(removeButton);

      expect(screen.queryByTestId('preview-container')).not.toBeInTheDocument();
    });

    it('should clear error when uploading new file after error', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const largeFile = createMockFile('large.jpg', 6 * 1024 * 1024, 'image/jpeg');
      const validFile = createMockFile('valid.jpg', 1024, 'image/jpeg');

      // Sync upload for error
      await userEvent.upload(input, largeFile);
      expect(screen.getByTestId('error-message')).toBeInTheDocument();

      await uploadFile(input, validFile);
      expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
    });
  });

  describe('TC-FE-001-07: Drag and Drop Functionality', () => {
    it('should apply dropzone class', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const dropzone = screen.getByTestId('dropzone');

      expect(dropzone).toHaveClass('dropzone');
    });

    it('should handle file drop', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const dropzone = screen.getByTestId('dropzone');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      fireEvent.drop(dropzone, {
        dataTransfer: { files: [file], types: ['Files'] },
      });

      // We need to simulate the progress for drop as well
      act(() => {
        jest.advanceTimersByTime(1100);
      });

      await waitFor(() => {
        expect(mockOnImageUpload).toHaveBeenCalledWith(file);
      });
    });
  });

  describe('TC-FE-001-08: Upload Progress', () => {
    it('should show progress bar during upload', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await userEvent.upload(input, file);
      // Don't fast forward fully yet
      
      const progressContainer = screen.getByTestId('progress-container');
      expect(progressContainer).toBeInTheDocument();
      
      // Complete it
      act(() => {
        jest.advanceTimersByTime(1100);
      });
    });

    it('should hide progress bar after upload completes', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.queryByTestId('progress-container')).not.toBeInTheDocument();
      });
    });

    it('should show preview after progress completes', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByTestId('preview-container')).toBeInTheDocument();
      });
    });
  });

  describe('TC-FE-001-09: Error Handling', () => {
    it('should show error for invalid file type', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.txt', 1024, 'text/plain');

      // This might be async if handled by react-dropzone logic which might be slightly delayed
      await userEvent.upload(input, file);
      
      // react-dropzone validation might be async, but error should appear
      await waitFor(() => {
        const errorMessage = screen.getByTestId('error-message');
        expect(errorMessage).toBeInTheDocument();
        expect(errorMessage).toHaveTextContent(
            'Please upload a valid image (JPG, PNG, GIF, or WebP)'
        );
      });
    });

    it('should have aria-live on error message', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.txt', 1024, 'text/plain');

      await userEvent.upload(input, file);

      await waitFor(() => {
        const errorMessage = screen.getByTestId('error-message');
        expect(errorMessage).toHaveAttribute('aria-live', 'assertive');
        expect(errorMessage).toHaveAttribute('role', 'alert');
      });
    });
  });

  describe('TC-FE-001-10: Accessibility', () => {
    it('should support keyboard navigation', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const dropzone = screen.getByTestId('dropzone');
      expect(dropzone).toHaveAttribute('tabIndex', '0');
    });

    it('should have proper ARIA labels', () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const dropzone = screen.getByTestId('dropzone');
      expect(dropzone).toHaveAttribute(
        'aria-label',
        'Upload image by clicking or dragging and dropping'
      );
    });

    it('should have progress bar with ARIA attributes', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await userEvent.upload(input, file);
      // Progress bar shows up immediately

      const progressBar = screen.getByRole('progressbar');
      expect(progressBar).toHaveAttribute('aria-valuemin', '0');
      expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      
      // Clean up
      act(() => {
        jest.advanceTimersByTime(1100);
      });
    });

    it('should have accessible remove button', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        const removeButton = screen.getByTestId('remove-button');
        expect(removeButton).toHaveAttribute('aria-label', 'Remove image');
        expect(removeButton).toHaveAttribute('type', 'button');
      });
    });
  });

  describe('TC-FE-001-11: Component Cleanup', () => {
    it('should clean up preview URL on unmount', async () => {
      const { unmount } = render(
        <ImageUpload onImageUpload={mockOnImageUpload} />
      );
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);
      await waitFor(() => {
        expect(screen.getByTestId('preview-image')).toBeInTheDocument();
      });

      unmount();
      expect(URL.revokeObjectURL).toHaveBeenCalled();
    });

    it('should clean up preview URL when removing image', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);
      await waitFor(() => {
        expect(screen.getByTestId('preview-container')).toBeInTheDocument();
      });

      const removeButton = screen.getByTestId('remove-button');
      fireEvent.click(removeButton);

      expect(URL.revokeObjectURL).toHaveBeenCalled();
    });
  });

  describe('TC-FE-001-12: Edge Cases', () => {
    it('should handle missing onImageUpload prop gracefully', async () => {
      render(<ImageUpload />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 1024, 'image/jpeg');

      await uploadFile(input, file);
    });

    it('should handle 0 byte file size formatting', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 0, 'image/jpeg');

      await uploadFile(input, file);

      await waitFor(() => {
        expect(screen.getByText(/0 Bytes/i)).toBeInTheDocument();
      });
    });

    it('should handle multiple rapid uploads', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} />);
      const input = screen.getByTestId('file-input');
      const file1 = createMockFile('test1.jpg', 1024, 'image/jpeg');
      const file2 = createMockFile('test2.jpg', 2048, 'image/jpeg');
      const file3 = createMockFile('test3.jpg', 3072, 'image/jpeg');

      // userEvent.upload supports multiple files
      await uploadFile(input, file1);
      await uploadFile(input, file2);
      await uploadFile(input, file3);

      expect(mockOnImageUpload).toHaveBeenCalledTimes(3);
    });

    it('should handle rejected file with size error', async () => {
      render(<ImageUpload onImageUpload={mockOnImageUpload} maxSize={1024} />);
      const input = screen.getByTestId('file-input');
      const file = createMockFile('test.jpg', 2048, 'image/jpeg');

      await userEvent.upload(input, file);

      expect(screen.getByTestId('error-message')).toBeInTheDocument();
    });
  });
});
