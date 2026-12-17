import os
import httpx
from dotenv import load_dotenv

load_dotenv()

BREVO_API_KEY = os.getenv("BREVO_API_KEY", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "hrd-demo@example.com")
SENDER_NAME = os.getenv("SENDER_NAME", "Tim Rekrutmen LUMA")


async def send_interview_invitation(
    to_email: str,
    to_name: str,
    job_title: str,
    scheduled_time_str: str,
    meet_link: str,
) -> dict:
    """Kirim email undangan wawancara resmi via Brevo Transactional Email API."""
    if not BREVO_API_KEY or BREVO_API_KEY == "your_brevo_free_api_key_here":
        raise ValueError("BREVO_API_KEY belum dikonfigurasi di .env")

    html_content = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h2 style="color: #111827;">Undangan Wawancara — {job_title}</h2>
        <p>Halo <strong>{to_name}</strong>,</p>
        <p>Selamat! Berdasarkan hasil evaluasi lamaran Anda untuk posisi <strong>{job_title}</strong>, kami mengundang Anda untuk mengikuti sesi wawancara online.</p>
        <div style="background-color: #f3f4f6; padding: 14px; border-radius: 6px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Jadwal:</strong> {scheduled_time_str}</p>
            <p style="margin: 4px 0;"><strong>Lokasi:</strong> Google Meet</p>
        </div>
        <p>
            <a href="{meet_link}" style="display: inline-block; background-color: #16a34a; color: #ffffff; padding: 10px 18px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                Gabung Google Meet
            </a>
        </p>
        <p style="font-size: 13px; color: #6b7280; margin-top: 20px;">
            Atau salin tautan berikut: <a href="{meet_link}">{meet_link}</a>
        </p>
        <p>Terima kasih dan sampai jumpa di sesi wawancara!</p>
        <p>Salam,<br/><strong>{SENDER_NAME}</strong></p>
    </div>
    """

    payload = {
        "sender": {"name": SENDER_NAME, "email": SENDER_EMAIL},
        "to": [{"email": to_email, "name": to_name}],
        "subject": f"Undangan Wawancara: {job_title}",
        "htmlContent": html_content,
    }

    headers = {
        "accept": "application/json",
        "api-key": BREVO_API_KEY,
        "content-type": "application/json",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(
            "https://api.brevo.com/v3/smtp/email",
            json=payload,
            headers=headers,
        )
        response.raise_for_status()
        return response.json()
