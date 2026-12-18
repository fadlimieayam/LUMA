import html
import os
from pathlib import Path
import httpx
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

BREVO_EMAIL_URL = "https://api.brevo.com/v3/smtp/email"


class MailerError(Exception):
    """Error saat konfigurasi atau pengiriman email melalui Brevo API."""


def render_interview_invitation_html(
    to_name: str,
    job_title: str,
    scheduled_time_str: str,
    meet_link: str,
    duration_minutes: int = 30,
    sender_name: str = "Tim Rekrutmen LUMA",
) -> str:
    """Menghasilkan template HTML email undangan wawancara resmi yang aman dari XSS."""
    safe_name = html.escape(to_name, quote=True)
    safe_title = html.escape(job_title, quote=True)
    safe_time = html.escape(scheduled_time_str, quote=True)
    safe_link = html.escape(meet_link, quote=True)
    safe_sender = html.escape(sender_name, quote=True)

    return f"""<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Undangan Wawancara - {safe_title}</title>
</head>
<body style="margin:0; padding:24px 12px; font-family:Arial, Helvetica, sans-serif; color:#232C4A;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px; margin:0 auto; background-color:#FFFFFF; border:1px solid #E6DEC8; border-radius:10px; overflow:hidden;">
    <tr>
      <td style="background-color:#232C4A; padding:24px 28px;">
        <p style="margin:0; font-size:11px; letter-spacing:1.2px; font-weight:bold; color:#F3D69C; text-transform:uppercase;">
          LUMA &bull; UNDANGAN WAWANCARA RESMI
        </p>
        <h1 style="margin:8px 0 0 0; font-size:20px; line-height:1.35; color:#FFFFFF;">
          {safe_title}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 14px 0; font-size:15px; line-height:1.6;">
          Halo <strong>{safe_name}</strong>,
        </p>
        <p style="margin:0 0 18px 0; font-size:14px; line-height:1.65; color:#4F566F;">
          Selamat! Berdasarkan hasil evaluasi lamaran Anda untuk posisi <strong style="color:#232C4A;">{safe_title}</strong>, kami mengundang Anda untuk mengikuti sesi wawancara online bersama tim kami.
        </p>

        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FCF8EE; border:1px solid #E6DEC8; border-radius:8px; margin-bottom:22px;">
          <tr>
            <td style="padding:16px 20px;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:13.5px; line-height:1.6;">
                <tr>
                  <td style="padding:4px 0; width:130px; color:#4F566F;">Posisi</td>
                  <td style="padding:4px 0; font-weight:bold; color:#232C4A;">{safe_title}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0; color:#4F566F;">Tanggal &amp; Jam</td>
                  <td style="padding:4px 0; font-weight:bold; color:#232C4A;">{safe_time}</td>
                </tr>
                <tr>
                  <td style="padding:4px 0; color:#4F566F;">Durasi</td>
                  <td style="padding:4px 0; font-weight:bold; color:#232C4A;">{duration_minutes} menit</td>
                </tr>
                <tr>
                  <td style="padding:4px 0; color:#4F566F;">Lokasi</td>
                  <td style="padding:4px 0; font-weight:bold; color:#232C4A;">Google Meet (Online)</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <p style="margin:0 0 22px 0; text-align:center;">
          <a href="{safe_link}" style="display:inline-block; background-color:#16a34a; color:#FFFFFF; padding:12px 24px; text-decoration:none; border-radius:6px; font-size:14px; font-weight:bold;">
            Gabung Google Meet
          </a>
        </p>

        <p style="margin:0 0 12px 0; font-size:12.5px; line-height:1.6; color:#4F566F;">
          Jika tombol di atas tidak berfungsi, salin dan buka tautan berikut di browser Anda:<br />
          <a href="{safe_link}" style="color:#232C4A; word-break:break-all;">{safe_link}</a>
        </p>
        <p style="margin:0 0 20px 0; font-size:12.5px; line-height:1.6; color:#4F566F;">
          Mohon bergabung 5 menit sebelum jadwal dimulai dan pastikan koneksi internet serta mikrofon Anda siap.
        </p>
        <p style="margin:0; font-size:14px; line-height:1.6;">
          Terima kasih dan sampai jumpa di sesi wawancara!<br />
          Salam,<br />
          <strong>{safe_sender}</strong>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>"""


def render_interview_invitation_text(
    to_name: str,
    job_title: str,
    scheduled_time_str: str,
    meet_link: str,
    duration_minutes: int = 30,
    sender_name: str = "Tim Rekrutmen LUMA",
) -> str:
    """Versi teks polos email undangan wawancara sebagai fallback textContent."""
    return (
        f"LUMA - UNDANGAN WAWANCARA RESMI\n\n"
        f"Halo {to_name},\n\n"
        f"Selamat! Berdasarkan hasil evaluasi lamaran Anda untuk posisi {job_title}, "
        f"kami mengundang Anda untuk mengikuti sesi wawancara online.\n\n"
        f"Detail Jadwal:\n"
        f"- Posisi        : {job_title}\n"
        f"- Tanggal & Jam : {scheduled_time_str}\n"
        f"- Durasi        : {duration_minutes} menit\n"
        f"- Lokasi        : Google Meet (Online)\n"
        f"- Tautan Meet   : {meet_link}\n\n"
        f"Mohon bergabung 5 menit sebelum jadwal dimulai.\n\n"
        f"Terima kasih,\n{sender_name}\n"
    )


async def send_interview_invitation(
    to_email: str,
    to_name: str,
    job_title: str,
    scheduled_time_str: str,
    meet_link: str,
    duration_minutes: int = 30,
) -> dict:
    """Kirim email undangan wawancara resmi via Brevo Transactional Email API."""
    load_dotenv(dotenv_path=ENV_PATH)

    brevo_api_key = os.getenv("BREVO_API_KEY", "").strip()
    sender_email = os.getenv("SENDER_EMAIL", "").strip()
    sender_name = os.getenv("SENDER_NAME", "Tim Rekrutmen LUMA").strip() or "Tim Rekrutmen LUMA"

    if not to_email or not to_email.strip():
        raise MailerError("Alamat email tujuan kandidat tidak boleh kosong.")
    if not brevo_api_key or brevo_api_key == "your_brevo_free_api_key_here":
        raise MailerError("BREVO_API_KEY belum dikonfigurasi di .env")
    if not sender_email or sender_email == "hrd-demo@example.com":
        raise MailerError("SENDER_EMAIL belum dikonfigurasi di .env")

    html_content = render_interview_invitation_html(
        to_name=to_name,
        job_title=job_title,
        scheduled_time_str=scheduled_time_str,
        meet_link=meet_link,
        duration_minutes=duration_minutes,
        sender_name=sender_name,
    )
    text_content = render_interview_invitation_text(
        to_name=to_name,
        job_title=job_title,
        scheduled_time_str=scheduled_time_str,
        meet_link=meet_link,
        duration_minutes=duration_minutes,
        sender_name=sender_name,
    )

    payload = {
        "sender": {"name": sender_name, "email": sender_email},
        "to": [{"email": to_email.strip(), "name": to_name}],
        "subject": f"Undangan Wawancara: {job_title}",
        "htmlContent": html_content,
        "textContent": text_content,
    }

    headers = {
        "accept": "application/json",
        "api-key": brevo_api_key,
        "content-type": "application/json",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.post(
            BREVO_EMAIL_URL,
            json=payload,
            headers=headers,
        )
        if response.status_code not in (200, 201, 202):
            raise MailerError(
                f"Gagal mengirim email via Brevo ({response.status_code}): {response.text}"
            )
        return response.json()
