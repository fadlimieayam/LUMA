import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Caveat,
  IBM_Plex_Mono,
  Nunito_Sans,
} from "next/font/google";
import "./globals.css";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LUMA: Ruang Kerja Rekrutmen HRD UMKM",
  description:
    "Asisten rekrutmen HRD untuk UMKM: unggah CV, evaluasi rubrik oleh agen AI, verifikasi GitHub dan LinkedIn, serta persetujuan jadwal wawancara Google Meet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${bricolageGrotesque.variable} ${nunitoSans.variable} ${caveat.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FCF8EE] font-sans text-[#232C4A] selection:bg-[#F3D69C] selection:text-[#232C4A]">
        {children}
      </body>
    </html>
  );
}
