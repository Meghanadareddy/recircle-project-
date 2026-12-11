import asyncio
import os
from typing import Any

import cloudinary
import cloudinary.uploader
from fastapi import UploadFile, status

from app.core.config import settings
from app.core.exceptions import AppException
from app.core.logger import logger

# Initialize Cloudinary configuration from URL
cloudinary.config(cloudinary_url=settings.CLOUDINARY_URL)

class CloudinaryService:
    ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
    ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
    MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 Megabytes

    def validate_file(self, file: UploadFile) -> None:
        """Validates file extension, MIME type, and size restrictions."""
        # 1. Validate Extension
        filename = file.filename or ""
        ext = os.path.splitext(filename)[1].lower().strip(".")
        if ext not in self.ALLOWED_EXTENSIONS:
            raise AppException(
                code="INVALID_FILE_EXTENSION",
                message=f"Unsupported file extension: .{ext}. Allowed: {', '.join(self.ALLOWED_EXTENSIONS)}",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        # 2. Validate MIME Type
        if file.content_type not in self.ALLOWED_MIME_TYPES:
            raise AppException(
                code="INVALID_MIME_TYPE",
                message=f"Unsupported file type: {file.content_type}. Allowed: {', '.join(self.ALLOWED_MIME_TYPES)}",
                status_code=status.HTTP_400_BAD_REQUEST
            )

    async def upload_image(self, file: UploadFile, folder: str) -> str:
        """
        Validates and uploads an image to Cloudinary asynchronously.
        Falls back to local disk storage if Cloudinary credentials are not set or upload fails.
        Returns the secure absolute URL or local static path.
        """
        self.validate_file(file)

        # Non-blocking file reading
        file_content = await file.read()
        file_size = len(file_content)
        await file.seek(0)  # Reset pointer

        # Validate size
        if file_size > self.MAX_FILE_SIZE_BYTES:
            raise AppException(
                code="FILE_TOO_LARGE",
                message="File size exceeds the 5MB limit.",
                status_code=status.HTTP_400_BAD_REQUEST
            )

        def sync_upload() -> dict[str, Any]:
            return cloudinary.uploader.upload(
                file.file,
                folder=f"recircle/{folder}",
                overwrite=True,
                resource_type="image"
            )

        # Attempt Cloudinary upload if URL appears valid
        has_key = settings.CLOUDINARY_URL and "api_key" not in settings.CLOUDINARY_URL.lower() and len(settings.CLOUDINARY_URL) > 20
        if has_key:
            try:
                result = await asyncio.to_thread(sync_upload)
                secure_url = result.get("secure_url")
                if secure_url:
                    logger.info("Image uploaded successfully to Cloudinary", url=secure_url, folder=folder)
                    return str(secure_url)
            except Exception as e:
                logger.warning("Cloudinary upload failed, falling back to local storage", error=str(e))

        # Local File Storage Fallback (stores in backend/uploads/{folder}/)
        try:
            import uuid
            import time
            target_dir = os.path.join("uploads", folder)
            os.makedirs(target_dir, exist_ok=True)
            
            ext = os.path.splitext(file.filename or "")[1].lower() or ".jpg"
            filename = f"img_{int(time.time())}_{uuid.uuid4().hex[:8]}{ext}"
            file_path = os.path.join(target_dir, filename)

            await file.seek(0)
            content = await file.read()
            with open(file_path, "wb") as f:
                f.write(content)

            local_url = f"/static/uploads/{folder}/{filename}"
            logger.info("Image saved to local storage fallback", url=local_url, path=file_path)
            return local_url
        except Exception as e:
            logger.error("Local storage image save failure", error=str(e))
            raise AppException(
                code="UPLOAD_FAILURE",
                message=f"Failed to save image file: {str(e)}",
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
            ) from None

    async def delete_image(self, public_url: str) -> None:
        """
        Attempts to delete an image resource from Cloudinary matching its secure URL.
        Fails silently to avoid breaking primary transaction logic, logging the trace.
        """
        if not public_url or "cloudinary" not in public_url:
            return

        # Extract Cloudinary Public ID from URL path
        # e.g., https://res.cloudinary.com/.../recircle/avatars/user_1.png -> recircle/avatars/user_1
        try:
            parts = public_url.split("/")
            # Cloudinary secure format: /vXXXXXX/folder/filename.ext
            # Locate public ID starting at directory level
            path_index = next(i for i, part in enumerate(parts) if part == "recircle")
            public_id_with_ext = "/".join(parts[path_index:])
            public_id = os.path.splitext(public_id_with_ext)[0]
        except Exception as e:
            logger.warning("Could not parse Cloudinary URL for deletion", url=public_url, error=str(e))
            return

        def sync_delete() -> dict[str, Any]:
            return cloudinary.uploader.destroy(public_id)

        try:
            await asyncio.to_thread(sync_delete)
            logger.info("Cloudinary resource deleted successfully", public_id=public_id)
        except Exception as e:
            logger.error("Failed to delete Cloudinary resource", public_id=public_id, error=str(e))

# Global service instance
cloudinary_service = CloudinaryService()
