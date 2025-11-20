"""
Image processing and validation service.
Implements US-BE-002 requirements for secure image handling.
"""
import base64
import io
import magic
from typing import Tuple, Dict, Any
from PIL import Image
from app.core.config import settings


class ImageProcessingError(Exception):
    """Custom exception for image processing errors."""

    def __init__(self, code: str, message: str, details: Dict[str, Any] = None):
        self.code = code
        self.message = message
        self.details = details or {}
        super().__init__(message)


class ImageProcessor:
    """
    Handles image validation, sanitization, and optimization.

    Follows SOLID principles:
    - Single Responsibility: Only handles image processing
    - Open/Closed: Extendable for new formats/features
    - Liskov Substitution: Can be replaced with enhanced processors
    - Interface Segregation: Simple, focused interface
    - Dependency Inversion: Depends on abstractions (config)
    """

    # Allowed MIME types
    ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp'
    ]

    # Compression threshold (2MB)
    COMPRESSION_THRESHOLD_BYTES = 2 * 1024 * 1024

    # Default compression quality
    DEFAULT_QUALITY = 85

    def __init__(self):
        """Initialize the image processor with configuration."""
        self.max_size_mb = settings.MAX_UPLOAD_SIZE_MB
        self.max_size_bytes = self.max_size_mb * 1024 * 1024

    def process_base64_image(self, base64_image: str) -> Tuple[bytes, Dict[str, Any]]:
        """
        Process a base64 encoded image through the complete pipeline.

        Pipeline:
        1. Decode base64
        2. Validate size
        3. Validate format
        4. Sanitize (remove EXIF)
        5. Optimize (compress if needed)

        Args:
            base64_image: Base64 encoded image string

        Returns:
            Tuple of (processed_image_bytes, metadata_dict)

        Raises:
            ImageProcessingError: If any validation or processing fails
        """
        # Step 1: Decode base64
        image_bytes = self._decode_base64(base64_image)

        # Step 2: Validate size
        self._validate_size(image_bytes)

        # Step 3: Validate format
        mime_type = self._validate_format(image_bytes)

        # Step 4 & 5: Load, sanitize, and optimize
        processed_bytes, metadata = self._process_image(image_bytes, mime_type)

        return processed_bytes, metadata

    def _decode_base64(self, base64_string: str) -> bytes:
        """
        Decode base64 string to bytes.

        Args:
            base64_string: Base64 encoded string

        Returns:
            Decoded bytes

        Raises:
            ImageProcessingError: If base64 decoding fails
        """
        try:
            return base64.b64decode(base64_string, validate=True)
        except Exception as e:
            raise ImageProcessingError(
                code="INVALID_BASE64",
                message="Invalid base64 encoding",
                details={"error": str(e)}
            )

    def _validate_size(self, image_bytes: bytes) -> None:
        """
        Validate image size against maximum allowed size.

        Args:
            image_bytes: Image data as bytes

        Raises:
            ImageProcessingError: If image exceeds size limit
        """
        size_bytes = len(image_bytes)
        size_mb = size_bytes / (1024 * 1024)

        if size_bytes > self.max_size_bytes:
            raise ImageProcessingError(
                code="IMAGE_TOO_LARGE",
                message=f"Image size {size_mb:.2f}MB exceeds maximum {self.max_size_mb}MB",
                details={
                    "size_mb": round(size_mb, 2),
                    "max_size_mb": self.max_size_mb
                }
            )

    def _validate_format(self, image_bytes: bytes) -> str:
        """
        Validate image format using MIME type detection.

        Args:
            image_bytes: Image data as bytes

        Returns:
            Detected MIME type

        Raises:
            ImageProcessingError: If format is not allowed
        """
        try:
            mime_type = magic.from_buffer(image_bytes, mime=True)
        except Exception as e:
            raise ImageProcessingError(
                code="MIME_DETECTION_FAILED",
                message="Failed to detect image format",
                details={"error": str(e)}
            )

        if mime_type not in self.ALLOWED_MIME_TYPES:
            raise ImageProcessingError(
                code="UNSUPPORTED_FORMAT",
                message=f"Image format '{mime_type}' is not supported",
                details={
                    "detected_format": mime_type,
                    "allowed_formats": self.ALLOWED_MIME_TYPES
                }
            )

        return mime_type

    def _process_image(self, image_bytes: bytes, mime_type: str) -> Tuple[bytes, Dict[str, Any]]:
        """
        Process image: sanitize and optimize.

        Args:
            image_bytes: Raw image bytes
            mime_type: Detected MIME type

        Returns:
            Tuple of (processed_bytes, metadata)

        Raises:
            ImageProcessingError: If image cannot be processed
        """
        try:
            # Open image with PIL
            image = Image.open(io.BytesIO(image_bytes))

            # Collect original metadata
            original_format = image.format
            original_size = len(image_bytes)
            original_dimensions = image.size

            # Sanitize: Remove EXIF data
            image = self._sanitize_image(image)

            # Optimize: Compress if needed
            processed_bytes, was_compressed = self._optimize_image(
                image,
                original_size,
                original_format
            )

            # Build metadata
            metadata = {
                "original_size_bytes": original_size,
                "processed_size_bytes": len(processed_bytes),
                "original_format": original_format,
                "mime_type": mime_type,
                "dimensions": {
                    "width": original_dimensions[0],
                    "height": original_dimensions[1]
                },
                "was_compressed": was_compressed,
                "compression_ratio": round(len(processed_bytes) / original_size, 2) if was_compressed else 1.0
            }

            return processed_bytes, metadata

        except ImageProcessingError:
            raise
        except Exception as e:
            raise ImageProcessingError(
                code="IMAGE_PROCESSING_FAILED",
                message="Failed to process image",
                details={"error": str(e)}
            )

    def _sanitize_image(self, image: Image.Image) -> Image.Image:
        """
        Sanitize image by removing EXIF data and metadata.

        Security measure to remove potentially sensitive information
        and embedded scripts in metadata.

        Args:
            image: PIL Image object

        Returns:
            Sanitized PIL Image object
        """
        # Create a new image without EXIF data
        # This removes all metadata including EXIF, GPS, and comments
        data = list(image.getdata())
        image_without_exif = Image.new(image.mode, image.size)
        image_without_exif.putdata(data)

        return image_without_exif

    def _optimize_image(
        self,
        image: Image.Image,
        original_size: int,
        original_format: str
    ) -> Tuple[bytes, bool]:
        """
        Optimize image by compressing if size exceeds threshold.

        Args:
            image: PIL Image object
            original_size: Original file size in bytes
            original_format: Original image format

        Returns:
            Tuple of (optimized_bytes, was_compressed)
        """
        # Determine if compression is needed
        needs_compression = original_size > self.COMPRESSION_THRESHOLD_BYTES

        # Convert format name for PIL save
        save_format = self._get_save_format(original_format)

        # Save image to bytes
        output = io.BytesIO()

        if needs_compression:
            # Apply compression
            if save_format in ['JPEG', 'WEBP']:
                image.save(output, format=save_format, quality=self.DEFAULT_QUALITY, optimize=True)
            elif save_format == 'PNG':
                image.save(output, format=save_format, optimize=True)
            else:  # GIF
                image.save(output, format=save_format, optimize=True)
        else:
            # Save without additional compression
            if save_format == 'JPEG':
                image.save(output, format=save_format, quality=95)
            else:
                image.save(output, format=save_format)

        return output.getvalue(), needs_compression

    def _get_save_format(self, pil_format: str) -> str:
        """
        Map PIL format to save format string.

        Args:
            pil_format: PIL detected format

        Returns:
            Format string for PIL save method
        """
        format_map = {
            'JPEG': 'JPEG',
            'PNG': 'PNG',
            'GIF': 'GIF',
            'WEBP': 'WEBP'
        }
        return format_map.get(pil_format, 'JPEG')
