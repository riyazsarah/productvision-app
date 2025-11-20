import '@testing-library/jest-dom';

// Mock window.URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock FileReader
class MockFileReader {
  readAsDataURL(file) {
    this.onload({
      target: {
        result: 'data:image/png;base64,mock-image-data',
      },
    });
  }
}

global.FileReader = MockFileReader;
