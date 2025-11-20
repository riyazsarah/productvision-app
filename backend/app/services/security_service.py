"""
Security service for input sanitization and validation.
Implements US-BE-004 security requirements.
"""
import bleach
from typing import List, Optional

class SecurityService:
    """
    Service for handling security-related operations like sanitization.
    Follows SOLID principles:
    - Single Responsibility: Only handles security/sanitization logic.
    """

    @staticmethod
    def sanitize_input(text: str, allowed_tags: Optional[List[str]] = None) -> str:
        """
        Sanitize user input by removing potentially malicious HTML/scripts.
        
        Args:
            text: Input text to sanitize
            allowed_tags: List of allowed HTML tags (default: empty list)
            
        Returns:
            Sanitized text string
        """
        if text is None:
            return ""
            
        tags = allowed_tags or []
        # clean() removes script tags and other malicious content
        # strip=True removes the tags but keeps the content, unless tags are in allowed_tags
        return bleach.clean(text, tags=tags, strip=True)

