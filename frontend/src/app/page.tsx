import Link from "next/link";
import { LandingHeroVideo } from "@/components/LandingHeroVideo";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FCF8EE] text-[#232C4A]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#DFBE7B]/90 bg-[#F8DCA6]/95 backdrop-blur-xs">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1560px] items-center justify-between gap-2 px-5 py-2.5 sm:min-h-[72px] sm:px-8 sm:py-3 lg:px-12 xl:px-16">
          <Link
            href="/"
            className="flex shrink-0 items-baseline rounded-md py-1 text-[#232C4A]"
          >
            <span className="font-heading text-2xl font-extrabold tracking-tight">
              LUMA
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama halaman depan"
            className="flex items-center gap-1.5 sm:gap-5"
          >
            <a
              href="#alur-kerja"
              className="inline-flex min-h-[40px] items-center rounded-lg px-2.5 text-sm font-medium text-[#232C4A] transition-colors hover:bg-[#E6C17B]/55 sm:min-h-[44px]"
            >
              Alur Kerja
            </a>
            <a
              href="#kontrol-hitl"
              className="hidden min-h-[44px] items-center rounded-lg px-2.5 text-sm font-medium text-[#232C4A] transition-colors hover:bg-[#E6C17B]/55 sm:inline-flex"
            >
              Kontrol HITL
            </a>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-lg bg-[#232C4A] px-3.5 py-2 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(35,44,74,0.16)] transition-all hover:-translate-y-0.5 hover:bg-[#33395B] active:translate-y-0 active:bg-[#192038] sm:min-h-[44px] sm:px-5 sm:py-2.5"
            >
              Buka Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section: Full-viewport adaptive warm cream-honey hero with crisp SVG waves & seamless looping stage */}
        <section
          aria-labelledby="hero-heading"
          className="relative flex min-h-[calc(100svh-64px)] items-center overflow-hidden border-b border-[#DFBE7B] bg-[#F8DCA6] sm:min-h-[calc(100svh-72px)]"
        >
          {/* Full-bleed desktop looping background animation (hidden on mobile) */}
          <LandingHeroVideo />

          <div className="relative z-10 mx-auto grid w-full max-w-[1560px] grid-cols-1 items-center gap-8 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-12 xl:px-16">
            {/* Hero Editorial Copy Column */}
            <div className="lg:col-span-7 xl:col-span-6">
              <h1
                id="hero-heading"
                className="font-heading text-[clamp(28px,7.2vw,44px)] leading-[1.12] font-extrabold tracking-[-0.025em] text-[#232C4A] lg:text-[clamp(38px,3.4vw,58px)] lg:leading-[1.1]"
              >
                <span className="block">Rekrutmen UMKM</span>
                <span className="font-hand relative mt-1 inline-block text-[clamp(42px,10.8vw,62px)] leading-[1.04] font-bold tracking-normal text-[#8C5800] lg:text-[clamp(52px,4.6vw,78px)]">
                  <span>Cepat dan Terkontrol</span>
                  {/* Organic hand-drawn pencil/marker underline following the text naturally */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 380 22"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-2 left-0 h-3.5 w-full sm:h-4"
                  >
                    <path
                      d="M3 13.5 C 72 6.5, 165 16.5, 256 9.5 C 308 5.5, 348 8.5, 377 11.5"
                      stroke="#AE7003"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16 17.5 C 110 13, 224 18.5, 358 13.5"
                      stroke="#E9AA03"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeOpacity="0.85"
                    />
                  </svg>
                </span>
                <span className="mt-2.5 block">Dengan Persetujuan HRD</span>
              </h1>

              <div className="mt-7 flex flex-wrap items-center gap-3.5 sm:mt-9">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#232C4A] px-6 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(35,44,74,0.18)] transition-all hover:-translate-y-0.5 hover:bg-[#33395B] active:translate-y-0 active:bg-[#192038] xl:min-h-[52px] xl:px-7 xl:text-base"
                >
                  Buka Dashboard HRD
                </Link>
                <a
                  href="#alur-kerja"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg border-[1.5px] border-[#232C4A] bg-[#F3D69C]/80 px-5 py-3 text-sm font-semibold text-[#232C4A] transition-colors hover:bg-[#E6C17B] xl:min-h-[52px] xl:px-6 xl:text-base"
                >
                  Lihat Alur Kerja
                </a>
              </div>

              <p className="mt-5 max-w-xl text-xs leading-relaxed font-medium text-[#4F566F] sm:mt-6 sm:text-sm">
                Tanpa login. Unggah CV, jalankan agen AI, dan tinjau seluruh
                keputusan sebelum undangan wawancara dikirim.
              </p>

              {/* Compact 3-stage anchor strip grounding the hero across all viewports */}
              <div className="mt-7 grid max-w-xl grid-cols-3 gap-3 border-t border-[#DFBE7B] pt-5 sm:mt-8 sm:gap-5 sm:pt-6">
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#8C5800] xl:text-xs">
                    01
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#232C4A] sm:text-sm xl:text-base">
                    Upload PDF / TXT
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#8C5800] xl:text-xs">
                    02
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#232C4A] sm:text-sm xl:text-base">
                    Skoring AI 0-100
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#8C5800] xl:text-xs">
                    03
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#232C4A] sm:text-sm xl:text-base">
                    Approval HRD
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Alur Kerja 3 Tahap FigJam (Editorial Warm Cream Paper) */}
        <section
          id="alur-kerja"
          aria-labelledby="workflow-heading"
          className="relative mx-auto w-full max-w-[1560px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20 xl:px-16"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2
                id="workflow-heading"
                className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.02em] text-[#232C4A] sm:text-4xl"
              >
                Alur Kerja: Otonomi Agen dan{" "}
                <span className="relative inline-block">
                  <span>Kontrol Manusia</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 14"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full"
                  >
                    <path
                      d="M2 9.5 C 62 3.5, 162 11.5, 238 6"
                      stroke="#E9AA03"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
            </div>

            {/* Subtle organic dotted flow note on desktop */}
            <div className="hidden items-center gap-2 md:flex">
              <span className="font-hand text-xl font-semibold text-[#8C5800]">
                3 tahap ringkas, tanpa login
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 48 20"
                fill="none"
                className="h-5 w-12 text-[#AE7003]"
              >
                <path
                  d="M2 14 C 16 4, 30 4, 44 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray="3 4"
                />
              </svg>
            </div>
          </div>

          {/* Row 1: Stage 01 & Stage 02 with subtle hand-drawn connector on desktop */}
          <div className="relative mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            <article className="flex flex-col justify-between rounded-xl border border-[#E6DEC8] bg-white p-6 shadow-[0_4px_20px_rgba(35,44,74,0.04)] transition-colors hover:border-[#C9BFA6] sm:p-8">
              <div>
                <p className="font-mono text-xs font-semibold text-[#8C5800]">
                  TAHAP 01
                </p>
                <h3 className="font-heading mt-2 text-xl font-bold tracking-tight text-[#232C4A] sm:text-2xl">
                  Input HRD (Tanpa Login)
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4F566F]">
                  Buka dashboard secara langsung, unggah berkas CV berformat PDF
                  atau TXT, lalu isi kriteria posisi beserta jumlah kandidat
                  terbaik yang ingin disaring.
                </p>
              </div>
              <div className="mt-6">
                <span className="inline-block rounded bg-[#ECEEF6] px-2.5 py-1 font-mono text-xs font-medium text-[#232C4A]">
                  Layar 01: Lowongan dan Upload CV
                </span>
              </div>
            </article>

            {/* Subtle dotted hand-drawn bridge between Stage 01 and Stage 02 */}
            <svg
              aria-hidden="true"
              viewBox="0 0 44 24"
              fill="none"
              className="pointer-events-none absolute top-1/2 left-1/2 z-10 hidden h-6 w-11 -translate-x-1/2 -translate-y-1/2 text-[#232C4A]/45 lg:block"
            >
              <path
                d="M2 14 C 14 6, 26 6, 39 13"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="3 4"
              />
              <path
                d="M34 8.5 L 40 13.5 L 33.5 17"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <article className="flex flex-col justify-between rounded-xl border border-[#E6DEC8] bg-white p-6 shadow-[0_4px_20px_rgba(35,44,74,0.04)] transition-colors hover:border-[#C9BFA6] sm:p-8">
              <div>
                <p className="font-mono text-xs font-semibold text-[#8C5800]">
                  TAHAP 02
                </p>
                <h3 className="font-heading mt-2 text-xl font-bold tracking-tight text-[#232C4A] sm:text-2xl">
                  Proses Otonomi Agen AI (9router)
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4F566F]">
                  Agen mengekstrak teks CV dengan PyMuPDF dan sanitasi anti
                  prompt-injection, menghitung skor rubrik 0 sampai 100, serta
                  memverifikasi tautan GitHub dan LinkedIn secara otomatis.
                </p>
              </div>
              <div className="mt-6">
                <span className="inline-block rounded bg-[#ECEEF6] px-2.5 py-1 font-mono text-xs font-medium text-[#232C4A]">
                  Layar 02: Live Agent Trace
                </span>
              </div>
            </article>
          </div>

          {/* Row 2: Emphasized Full-Width Stage 03 HITL Approval Gate */}
          <article
            id="kontrol-hitl"
            className="relative mt-7 flex flex-col justify-between gap-6 rounded-xl border-[1.5px] border-[#AE7003] bg-[#FDF3D8] p-6 shadow-[0_10px_28px_rgba(174,112,3,0.08)] sm:p-8 lg:flex-row lg:items-center"
          >
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono text-xs font-semibold text-[#8C5800]">
                  TAHAP 03: HUMAN-IN-THE-LOOP (APPROVAL GATE)
                </p>
                <span className="font-hand inline-flex items-center gap-1.5 text-lg font-semibold text-[#232C4A]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 14"
                    fill="none"
                    className="h-3.5 w-6 text-[#AE7003]"
                  >
                    <path
                      d="M22 7 C 14 7, 10 7, 3 7"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="2 3"
                    />
                    <path
                      d="M7 3 L 2.5 7 L 7 11"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>selalu berhenti dulu di sini</span>
                </span>
              </div>

              <h3 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-[#232C4A] sm:text-[26px]">
                Tinjau, Atur Tanggal dan Konfirmasi Undangan
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#33395B]">
                Agen selalu berhenti di status{" "}
                <code className="rounded bg-white/85 px-1.5 py-0.5 font-mono text-xs font-semibold text-[#232C4A]">
                  PENDING_APPROVAL
                </code>
                . HRD membaca alasan penilaian AI, memilih kandidat yang lolos
                atau menolak yang tidak sesuai (tercatat ke Audit Log), serta
                mengatur tanggal dan jam wawancara sebelum link Google Meet dan
                email dikirim.
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href="/dashboard"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#E9AA03] px-6 py-3 text-sm font-bold text-[#232C4A] shadow-[0_4px_14px_rgba(174,112,3,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#D99B00] active:translate-y-0 active:bg-[#C68D00] lg:w-auto"
              >
                Masuk ke Dashboard HRD
              </Link>
            </div>
          </article>
        </section>
      </main>

      {/* Compact Real Footer */}
      <footer className="border-t border-[#33395B] bg-[#232C4A] text-white">
        <div className="mx-auto flex w-full max-w-[1560px] flex-col items-start justify-between gap-3 px-5 py-7 sm:flex-row sm:items-center sm:px-8 lg:px-12 xl:px-16">
          <div className="flex items-baseline gap-3">
            <span className="font-heading text-lg font-extrabold tracking-tight">
              LUMA
            </span>
            <span className="text-xs text-[#E6DEC8]">
              Asisten Rekrutmen AI untuk UMKM (TechLeague 2026)
            </span>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#F3D69C] underline-offset-4 hover:underline"
          >
            Buka Dashboard HRD
          </Link>
        </div>
      </footer>
    </div>
  );
}
