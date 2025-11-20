"""
Unit tests for ImageProcessor service.
Implements test cases from US-BE-002.
"""
import base64
import io
import pytest
from PIL import Image
from app.services.image_processor import ImageProcessor, ImageProcessingError


class TestImageProcessorInitialization:
    """Test ImageProcessor initialization."""

    def test_processor_initialization(self):
        """Verify processor initializes with correct default values."""
        processor = ImageProcessor()
        assert processor.max_size_mb == 5
        assert processor.max_size_bytes == 5 * 1024 * 1024
        assert processor.DEFAULT_QUALITY == 85


class TestBase64Decoding:
    """Test base64 decoding functionality."""

    def test_valid_base64_decoding(self):
        """TC-BE-002-04: Verify valid base64 string is decoded correctly."""
        processor = ImageProcessor()
        # Create a valid PNG image and encode it
        img_bytes = create_test_image('PNG')
        base64_str = base64.b64encode(img_bytes).decode('utf-8')

        decoded = processor._decode_base64(base64_str)
        assert isinstance(decoded, bytes)
        assert len(decoded) > 0

    def test_invalid_base64_string(self):
        """TC-BE-002-04: Verify invalid base64 raises appropriate error."""
        processor = ImageProcessor()

        with pytest.raises(ImageProcessingError) as exc_info:
            processor._decode_base64("not-valid-base64!!!")

        assert exc_info.value.code == "INVALID_BASE64"
        assert "Invalid base64" in exc_info.value.message


class TestSizeValidation:
    """Test image size validation."""

    def test_image_within_size_limit(self):
        """TC-BE-002-03: Verify image under 5MB passes validation."""
        processor = ImageProcessor()
        # Create small image (< 1KB)
        small_image = b'x' * 1000
        processor._validate_size(small_image)  # Should not raise

    def test_image_exceeds_size_limit(self):
        """TC-BE-002-03: Verify image over 5MB fails validation."""
        processor = ImageProcessor()
        # Create large image (6MB)
        large_image = b'x' * (6 * 1024 * 1024)

        with pytest.raises(ImageProcessingError) as exc_info:
            processor._validate_size(large_image)

        assert exc_info.value.code == "IMAGE_TOO_LARGE"
        assert "exceeds maximum" in exc_info.value.message
        assert exc_info.value.details['max_size_mb'] == 5

    def test_image_exactly_at_limit(self):
        """TC-BE-002-03: Verify image exactly at 5MB passes."""
        processor = ImageProcessor()
        # Create image exactly 5MB
        exact_image = b'x' * (5 * 1024 * 1024)
        processor._validate_size(exact_image)  # Should not raise


class TestFormatValidation:
    """Test image format validation using MIME types."""

    def test_valid_jpeg_format(self):
        """TC-BE-002-01: Verify JPEG images are accepted."""
        processor = ImageProcessor()
        jpeg_bytes = create_test_image('JPEG')

        mime_type = processor._validate_format(jpeg_bytes)
        assert mime_type == 'image/jpeg'

    def test_valid_png_format(self):
        """TC-BE-002-01: Verify PNG images are accepted."""
        processor = ImageProcessor()
        png_bytes = create_test_image('PNG')

        mime_type = processor._validate_format(png_bytes)
        assert mime_type == 'image/png'

    def test_valid_gif_format(self):
        """TC-BE-002-01: Verify GIF images are accepted."""
        processor = ImageProcessor()
        gif_bytes = create_test_image('GIF')

        mime_type = processor._validate_format(gif_bytes)
        assert mime_type == 'image/gif'

    def test_valid_webp_format(self):
        """TC-BE-002-01: Verify WebP images are accepted."""
        processor = ImageProcessor()
        webp_bytes = create_test_image('WEBP')

        mime_type = processor._validate_format(webp_bytes)
        assert mime_type == 'image/webp'

    def test_invalid_text_file(self):
        """TC-BE-002-02: Verify text files are rejected."""
        processor = ImageProcessor()
        text_bytes = b'This is just text, not an image'

        with pytest.raises(ImageProcessingError) as exc_info:
            processor._validate_format(text_bytes)

        assert exc_info.value.code == "UNSUPPORTED_FORMAT"
        assert "not supported" in exc_info.value.message

    def test_invalid_pdf_file(self):
        """TC-BE-002-02: Verify PDF files are rejected."""
        processor = ImageProcessor()
        # PDF magic bytes
        pdf_bytes = b'%PDF-1.4\n'

        with pytest.raises(ImageProcessingError) as exc_info:
            processor._validate_format(pdf_bytes)

        assert exc_info.value.code == "UNSUPPORTED_FORMAT"


class TestImageSanitization:
    """Test EXIF data removal and sanitization."""

    def test_exif_removal(self):
        """TC-BE-002-05: Verify EXIF data is removed from images."""
        processor = ImageProcessor()

        # Create image with EXIF data
        img = Image.new('RGB', (100, 100), color='red')
        exif_data = img.getexif()
        exif_data[0x0132] = "Test DateTime"  # DateTime tag

        # Sanitize the image
        sanitized = processor._sanitize_image(img)

        # Verify EXIF data is removed
        assert sanitized.mode == img.mode
        assert sanitized.size == img.size
        assert len(sanitized.getexif()) == 0

    def test_sanitize_preserves_image_data(self):
        """Verify sanitization preserves actual image content."""
        processor = ImageProcessor()

        # Create a specific image
        img = Image.new('RGB', (50, 50), color='blue')
        sanitized = processor._sanitize_image(img)

        # Verify dimensions and mode preserved
        assert sanitized.size == (50, 50)
        assert sanitized.mode == 'RGB'


class TestImageOptimization:
    """Test image compression and optimization."""

    def test_small_image_not_compressed(self):
        """TC-BE-002-06: Verify images under 2MB are not compressed."""
        processor = ImageProcessor()

        # Create small image (< 2MB)
        img = Image.new('RGB', (100, 100), color='green')
        img_bytes = image_to_bytes(img, 'PNG')
        original_size = len(img_bytes)

        optimized_bytes, was_compressed = processor._optimize_image(
            img, original_size, 'PNG'
        )

        assert was_compressed is False
        assert isinstance(optimized_bytes, bytes)

    def test_large_image_gets_compressed(self):
        """TC-BE-002-06: Verify images over 2MB are compressed."""
        processor = ImageProcessor()

        # Create larger image
        img = Image.new('RGB', (1000, 1000), color='red')
        img_bytes = image_to_bytes(img, 'JPEG', quality=100)

        # Force original size to be > 2MB for testing
        original_size = 3 * 1024 * 1024

        optimized_bytes, was_compressed = processor._optimize_image(
            img, original_size, 'JPEG'
        )

        assert was_compressed is True
        assert len(optimized_bytes) < original_size

    def test_compression_maintains_format(self):
        """Verify compression maintains original image format."""
        processor = ImageProcessor()

        for fmt in ['JPEG', 'PNG', 'GIF']:
            img = Image.new('RGB', (200, 200), color='yellow')
            original_size = 1000  # Small size, no compression needed

            optimized_bytes, _ = processor._optimize_image(img, original_size, fmt)

            # Verify can be opened as image
            optimized_img = Image.open(io.BytesIO(optimized_bytes))
            assert optimized_img.format == fmt


class TestCompleteProcessingPipeline:
    """Test the complete image processing pipeline."""

    def test_successful_png_processing(self):
        """
        Test complete pipeline with valid PNG image.
        Pipeline: decode -> validate size -> validate format -> sanitize -> optimize
        """
        processor = ImageProcessor()

        # Create and encode PNG
        png_bytes = create_test_image('PNG', size=(300, 300))
        base64_str = base64.b64encode(png_bytes).decode('utf-8')

        processed_bytes, metadata = processor.process_base64_image(base64_str)

        # Verify processing succeeded
        assert isinstance(processed_bytes, bytes)
        assert len(processed_bytes) > 0

        # Verify metadata
        assert metadata['mime_type'] == 'image/png'
        assert metadata['dimensions']['width'] == 300
        assert metadata['dimensions']['height'] == 300
        assert metadata['original_format'] == 'PNG'
        assert 'was_compressed' in metadata
        assert 'compression_ratio' in metadata

    def test_successful_jpeg_processing(self):
        """Test complete pipeline with valid JPEG image."""
        processor = ImageProcessor()

        jpeg_bytes = create_test_image('JPEG', size=(400, 400))
        base64_str = base64.b64encode(jpeg_bytes).decode('utf-8')

        processed_bytes, metadata = processor.process_base64_image(base64_str)

        assert metadata['mime_type'] == 'image/jpeg'
        assert metadata['original_format'] == 'JPEG'

    def test_pipeline_with_invalid_base64(self):
        """Test pipeline fails gracefully with invalid base64."""
        processor = ImageProcessor()

        with pytest.raises(ImageProcessingError) as exc_info:
            processor.process_base64_image("invalid!!!base64")

        assert exc_info.value.code == "INVALID_BASE64"

    def test_pipeline_with_oversized_image(self):
        """Test pipeline rejects images exceeding size limit."""
        processor = ImageProcessor()

        # Create large image (>5MB)
        large_bytes = b'x' * (6 * 1024 * 1024)
        base64_str = base64.b64encode(large_bytes).decode('utf-8')

        with pytest.raises(ImageProcessingError) as exc_info:
            processor.process_base64_image(base64_str)

        assert exc_info.value.code == "IMAGE_TOO_LARGE"

    def test_pipeline_with_unsupported_format(self):
        """Test pipeline rejects unsupported file formats."""
        processor = ImageProcessor()

        # Encode text as base64
        text_bytes = b'This is not an image file'
        base64_str = base64.b64encode(text_bytes).decode('utf-8')

        with pytest.raises(ImageProcessingError) as exc_info:
            processor.process_base64_image(base64_str)

        assert exc_info.value.code == "UNSUPPORTED_FORMAT"

    def test_metadata_accuracy(self):
        """Verify metadata contains accurate information."""
        processor = ImageProcessor()

        # Create specific size image
        img_bytes = create_test_image('PNG', size=(640, 480))
        base64_str = base64.b64encode(img_bytes).decode('utf-8')

        _, metadata = processor.process_base64_image(base64_str)

        # Verify all required metadata fields
        assert 'original_size_bytes' in metadata
        assert 'processed_size_bytes' in metadata
        assert 'mime_type' in metadata
        assert 'dimensions' in metadata
        assert 'was_compressed' in metadata
        assert 'compression_ratio' in metadata

        # Verify dimension accuracy
        assert metadata['dimensions']['width'] == 640
        assert metadata['dimensions']['height'] == 480


class TestEdgeCases:
    """Test edge cases and error handling."""

    def test_minimal_valid_image(self):
        """Test processing of minimal 1x1 pixel image."""
        processor = ImageProcessor()

        # Create minimal 1x1 image
        tiny_bytes = create_test_image('PNG', size=(1, 1))
        base64_str = base64.b64encode(tiny_bytes).decode('utf-8')

        processed_bytes, metadata = processor.process_base64_image(base64_str)

        assert metadata['dimensions']['width'] == 1
        assert metadata['dimensions']['height'] == 1

    def test_corrupted_image_data(self):
        """Test handling of corrupted image data."""
        processor = ImageProcessor()

        # Create valid PNG bytes then corrupt them
        valid_bytes = create_test_image('PNG')
        corrupted_bytes = valid_bytes[:10] + b'CORRUPTED' + valid_bytes[20:]
        base64_str = base64.b64encode(corrupted_bytes).decode('utf-8')

        with pytest.raises(ImageProcessingError) as exc_info:
            processor.process_base64_image(base64_str)

        assert exc_info.value.code in ["IMAGE_PROCESSING_FAILED", "UNSUPPORTED_FORMAT"]


# Helper Functions

def create_test_image(fmt: str, size: tuple = (100, 100), color: str = 'red') -> bytes:
    """
    Create a test image in specified format.

    Args:
        fmt: Image format (PNG, JPEG, GIF, WEBP)
        size: Image dimensions (width, height)
        color: Fill color

    Returns:
        Image data as bytes
    """
    img = Image.new('RGB', size, color=color)
    return image_to_bytes(img, fmt)


def image_to_bytes(img: Image.Image, fmt: str, quality: int = 95) -> bytes:
    """
    Convert PIL Image to bytes.

    Args:
        img: PIL Image object
        fmt: Output format
        quality: JPEG quality (default 95)

    Returns:
        Image data as bytes
    """
    output = io.BytesIO()
    if fmt == 'JPEG':
        img.save(output, format=fmt, quality=quality)
    else:
        img.save(output, format=fmt)
    return output.getvalue()
