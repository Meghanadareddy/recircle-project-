import asyncio
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings
from app.core.logger import logger


class EmailService:
    @staticmethod
    def _send_smtp_email(to_email: str, subject: str, html_content: str) -> None:
        """Synchronous SMTP email delivery function executed on a worker thread."""
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
        msg["To"] = to_email

        msg.attach(MIMEText(html_content, "html"))

        # Configure SMTP connection
        server: smtplib.SMTP
        if settings.SMTP_SSL:
            server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT)
        else:
            server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
            if settings.SMTP_TLS:
                server.starttls()
        
        try:
            # Login and send mail
            if settings.SMTP_USER and settings.SMTP_PASSWORD:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_FROM_EMAIL, to_email, msg.as_string())
            logger.info("Email sent successfully", recipient=to_email, subject=subject)
        except Exception as e:
            logger.error("Failed to send email", error=str(e), recipient=to_email)
            raise e
        finally:
            server.quit()

    async def send_email(self, to_email: str, subject: str, html_content: str) -> None:
        """Asynchronous wrapper that runs the SMTP email execution on a background thread pool."""
        # Non-blocking async execution using standard thread pools
        await asyncio.to_thread(self._send_smtp_email, to_email, subject, html_content)

    async def send_otp_email(self, to_email: str, otp_code: str) -> None:
        """Sends a verification OTP code to the user's email."""
        subject = "ReCircle Verification Code"
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2 style="color: #4CAF50; text-align: center;">Verify Your ReCircle Account</h2>
                    <p>Thank you for choosing ReCircle. Use the verification code below to complete your authentication request:</p>
                    <div style="font-size: 32px; font-weight: bold; text-align: center; color: #4CAF50; margin: 30px 0; letter-spacing: 5px;">
                        {otp_code}
                    </div>
                    <p style="font-size: 14px; color: #777;">This code is valid for 10 minutes. If you did not request this code, please ignore this email.</p>
                </div>
            </body>
        </html>
        """
        await self.send_email(to_email, subject, html_content)

    async def send_welcome_email(self, to_email: str, name: str) -> None:
        """Sends a registration welcome email to the newly created user."""
        subject = "Welcome to ReCircle!"
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2 style="color: #4CAF50;">Welcome to ReCircle, {name}!</h2>
                    <p>Your account is successfully registered and verified.</p>
                    <p>Start posting recycling listings, schedule pickup requests with waste factories, and earn green rewards today.</p>
                </div>
            </body>
        </html>
        """
        await self.send_email(to_email, subject, html_content)

    async def send_password_reset_email(self, to_email: str, otp_code: str) -> None:
        """Sends a password recovery verification OTP code."""
        subject = "ReCircle Password Reset Code"
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                    <h2 style="color: #d9534f; text-align: center;">Reset Your Password</h2>
                    <p>We received a request to reset your password. Use the verification code below to authorize the request:</p>
                    <div style="font-size: 32px; font-weight: bold; text-align: center; color: #d9534f; margin: 30px 0; letter-spacing: 5px;">
                        {otp_code}
                    </div>
                    <p style="font-size: 14px; color: #777;">This code is valid for 10 minutes. If you did not request a password reset, please ignore this message.</p>
                </div>
            </body>
        </html>
        """
        await self.send_email(to_email, subject, html_content)

# Global email service instance
email_service = EmailService()
