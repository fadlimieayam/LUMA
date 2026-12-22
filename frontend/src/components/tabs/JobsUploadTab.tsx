"use client";

import { useRef, useState } from "react";
import { JobPosting, UploadedCV } from "@/types/hrd";

interface JobsUploadTabProps {
  job: JobPosting | null;
  uploadedCvs: UploadedCV[];
  onSaveJob: (job: JobPosting) => void;
  onAddFiles: (files: FileList) => void;
  onRemoveCv: (id: string) => void;
  onLoadSyntheticCvs: () => void;
  onRunAgent: (jobOverride: JobPosting) => void;
  isSubmitting?: boolean;
}

export function JobsUploadTab({
  job,
  uploadedCvs,
  onSaveJob,
  onAddFiles,
  onRemoveCv,
  onLoadSyntheticCvs,
  onRunAgent,
  isSubmitting = false,
}: JobsUploadTabProps) {
  const [title, setTitle] = useState(job?.title ?? "");
  const [department, setDepartment] = useState(job?.department ?? "");
  const [experienceLevel, setExperienceLevel] = useState(
    job?.experienceLevel ?? ""
  );
  const [targetCount, setTargetCount] = useState(
    job?.targetCandidateCount ?? 5
  );
  const [skillsInput, setSkillsInput] = useState(
    job?.requiredSkills.join(", ") ?? ""
  );
  const [description, setDescription] = useState(job?.description ?? "");

  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync form inputs when synthetic demo is loaded externally
  const prevJobIdRef = useRef<string | null>(job?.id ?? null);
  if ((job?.id ?? null) !== prevJobIdRef.current) {
    prevJobIdRef.current = job?.id ?? null;
    if (job) {
      setTitle(job.title);
      setDepartment(job.department);
      setExperienceLevel(job.experienceLevel);
      setTargetCount(job.targetCandidateCount);
      setSkillsInput(job.requiredSkills.join(", "));
      setDescription(job.description);
      setFormError(null);
      setRunError(null);
    }
  }

  const parsedSkills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setRunError(null);

    if (!title.trim()) {
      setFormError("Judul Posisi wajib diisi sebelum menyimpan kriteria.");
      return;
    }
    if (parsedSkills.length === 0) {
      setFormError("Masukkan minimal satu Skill Wajib untuk rubrik penilaian.");
      return;
    }
    const clampedCount = Math.max(1, Math.min(15, Number(targetCount) || 5));
    setTargetCount(clampedCount);

    onSaveJob({
      id: job?.id ?? `job-${Date.now()}`,
      title: title.trim(),
      department: department.trim() || "Umum",
      experienceLevel: experienceLevel.trim() || "Terbuka",
      targetCandidateCount: clampedCount,
      requiredSkills: parsedSkills,
      description: description.trim(),
      updatedAt: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
    setSavedNotice(
      `Kriteria disimpan (mencari ${clampedCount} kandidat terbaik).`
    );
  };

  const handleFileSelection = (files: FileList | null) => {
    setUploadError(null);
    setRunError(null);
    if (!files || files.length === 0) return;

    const invalid = Array.from(files).filter(
      (f) => !/\.(pdf|txt)$/i.test(f.name)
    );
    if (invalid.length > 0) {
      setUploadError(
        `Format tidak didukung: ${invalid.map((f) => f.name).join(", ")}. Gunakan berkas PDF atau TXT.`
      );
      return;
    }
    const oversized = Array.from(files).filter(
      (f) => f.size > 2 * 1024 * 1024
    );
    if (oversized.length > 0) {
      setUploadError(
        `Ukuran file melebihi batas 2 MB: ${oversized.map((f) => f.name).join(", ")}.`
      );
      return;
    }
    onAddFiles(files);
  };

  const handleRunClick = () => {
    setRunError(null);
    if (!title.trim() || parsedSkills.length === 0) {
      setRunError(
        "Lengkapi Judul Posisi dan Skill Wajib terlebih dahulu sebelum menjalankan agen."
      );
      return;
    }
    if (uploadedCvs.length === 0) {
      setRunError(
        "Unggah minimal 1 berkas CV (atau klik Muat 5 CV Sintetis) sebelum menjalankan agen."
      );
      return;
    }

    // Persist latest form values before launching trace
    const clampedCount = Math.max(1, Math.min(15, Number(targetCount) || 5));
    const latestJob: JobPosting = {
      id: job?.id ?? `job-${Date.now()}`,
      backendId: job?.backendId,
      title: title.trim(),
      department: department.trim() || "Umum",
      experienceLevel: experienceLevel.trim() || "Terbuka",
      targetCandidateCount: clampedCount,
      requiredSkills: parsedSkills,
      description: description.trim(),
      updatedAt: new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    onSaveJob(latestJob);
    onRunAgent(latestJob);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left 7 cols: Kriteria Lowongan & Jumlah Kandidat */}
      <section
        aria-labelledby="job-form-heading"
        className="flex flex-col rounded-[10px] border border-[#E6DEC8] bg-white p-5 sm:p-6 xl:col-span-7"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="job-form-heading"
            className="text-base font-bold text-[#232C4A]"
          >
            Kriteria Lowongan dan Jumlah Kandidat
          </h2>
          <code className="rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-medium text-[#232C4A]">
            POST /api/jobs
          </code>
        </div>

        <form
          onSubmit={handleFormSubmit}
          noValidate
          className="flex flex-1 flex-col space-y-4"
        >
          {formError && (
            <div
              role="alert"
              className="rounded-md border border-[#A62626] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#A62626]"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="job-title"
              className="mb-1.5 block text-xs font-semibold text-[#232C4A]"
            >
              Judul Posisi
            </label>
            <input
              id="job-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSavedNotice(null);
              }}
              placeholder="Contoh: Junior Frontend Engineer (Next.js)"
              className="min-h-[44px] w-full rounded-md border border-[#C9BFA6] bg-white px-3.5 py-2 text-sm text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="job-department"
                className="mb-1.5 block text-xs font-semibold text-[#232C4A]"
              >
                Departemen
              </label>
              <input
                id="job-department"
                type="text"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setSavedNotice(null);
                }}
                placeholder="Contoh: Engineering"
                className="min-h-[44px] w-full rounded-md border border-[#C9BFA6] bg-white px-3 py-2 text-sm text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
              />
            </div>

            <div>
              <label
                htmlFor="job-experience"
                className="mb-1.5 block text-xs font-semibold text-[#232C4A]"
              >
                Pengalaman
              </label>
              <input
                id="job-experience"
                type="text"
                value={experienceLevel}
                onChange={(e) => {
                  setExperienceLevel(e.target.value);
                  setSavedNotice(null);
                }}
                placeholder="Contoh: 0-2 Tahun"
                className="min-h-[44px] w-full rounded-md border border-[#C9BFA6] bg-white px-3 py-2 text-sm text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
              />
            </div>

            <div>
              <label
                htmlFor="job-target-count"
                className="mb-1.5 block text-xs font-bold text-[#8C5800]"
              >
                Jumlah Kandidat Terbaik
              </label>
              <input
                id="job-target-count"
                type="number"
                min={1}
                max={15}
                value={targetCount}
                onChange={(e) => {
                  setTargetCount(Number(e.target.value));
                  setSavedNotice(null);
                }}
                className="min-h-[44px] w-full rounded-md border-[1.5px] border-[#AE7003] bg-[#FDF3D8]/60 px-3 py-2 font-mono text-sm font-semibold text-[#232C4A] focus:border-[#232C4A]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="job-skills"
              className="mb-1.5 block text-xs font-semibold text-[#232C4A]"
            >
              Skill Wajib (pisahkan dengan koma)
            </label>
            <input
              id="job-skills"
              type="text"
              value={skillsInput}
              onChange={(e) => {
                setSkillsInput(e.target.value);
                setSavedNotice(null);
              }}
              placeholder="Contoh: Next.js, React, TypeScript, Tailwind CSS, REST API"
              className="min-h-[44px] w-full rounded-md border border-[#C9BFA6] bg-white px-3.5 py-2 text-sm text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
            />
            {parsedSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded bg-[#ECEEF6] px-2.5 py-0.5 text-xs font-medium text-[#232C4A]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col">
            <label
              htmlFor="job-description"
              className="mb-1.5 block text-xs font-semibold text-[#232C4A]"
            >
              Catatan Kriteria untuk Agen
            </label>
            <textarea
              id="job-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setSavedNotice(null);
              }}
              placeholder="Tuliskan prioritas penilaian: misal bobot portofolio GitHub, pengalaman proyek nyata, atau kesiapan kerja tim."
              className="min-h-[96px] w-full flex-1 resize-y rounded-md border border-[#C9BFA6] bg-white px-3.5 py-2.5 text-sm text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#232C4A] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#33395B] active:bg-[#192038]"
            >
              Simpan Kriteria Lowongan
            </button>
            {savedNotice && (
              <p
                role="status"
                className="text-xs font-semibold text-[#8C5800]"
              >
                {savedNotice}
              </p>
            )}
          </div>
        </form>
      </section>

      {/* Right 5 cols: Multi-Upload CV Queue */}
      <section
        aria-labelledby="cv-upload-heading"
        className="flex flex-col rounded-[10px] border border-[#E6DEC8] bg-white p-5 sm:p-6 xl:col-span-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="cv-upload-heading"
              className="text-base font-bold text-[#232C4A]"
            >
              Antrean Berkas CV
            </h2>
            <p className="mt-0.5 text-xs text-[#4F566F]">
              Format PDF atau TXT, maksimal 15 file per sesi.
            </p>
          </div>
          <code className="rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-medium text-[#232C4A]">
            POST /api/candidates/upload
          </code>
        </div>

        {/* Real Drag-and-Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileSelection(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-lg border-[1.5px] border-dashed px-4 py-6 text-center transition-colors ${
            isDragging
              ? "border-[#AE7003] bg-[#FDF3D8]"
              : "border-[#C9BFA6] bg-[#FCF8EE]"
          }`}
        >
          <p className="text-sm font-bold text-[#232C4A]">
            Tarik dan letakkan file CV di sini
          </p>
          <p className="mt-1 text-xs text-[#4F566F]">
            Mendukung banyak file PDF atau TXT sekaligus.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt"
            onChange={(e) => {
              handleFileSelection(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
            id="cv-file-input"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-3.5 inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-4 py-2 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/50"
          >
            Pilih Berkas dari Komputer
          </button>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="mt-3 rounded-md border border-[#A62626] bg-[#FDF2F2] px-3 py-2 text-xs font-medium text-[#A62626]"
          >
            {uploadError}
          </div>
        )}

        {/* Queue List or Honest Empty State (R-27) */}
        <div className="mt-4 flex-1">
          {uploadedCvs.length === 0 ? (
            <div className="rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-4 text-left">
              <p className="font-mono text-[11px] font-semibold text-[#8C5800]">
                ANTREAN KOSONG
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4F566F]">
                Belum ada berkas CV yang diunggah. Pilih file PDF/TXT dari
                komputer Anda, atau muat 5 berkas sintetis untuk langsung
                menguji alur agen AI.
              </p>
              <button
                type="button"
                onClick={onLoadSyntheticCvs}
                className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#AE7003] bg-[#FDF3D8] px-3.5 py-2 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]"
              >
                Muat 5 CV Sintetis
              </button>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#4F566F]">
                <span>Berkas dalam Antrean ({uploadedCvs.length} file)</span>
                <span className="font-mono text-[11px] text-[#8C5800]">
                  Siap diproses
                </span>
              </div>
              <ul className="max-h-[250px] space-y-2 overflow-y-auto pr-0.5">
                {uploadedCvs.map((cv) => (
                  <li
                    key={cv.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 py-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-xs font-medium text-[#232C4A]">
                        {cv.fileName}
                      </p>
                      <p className="text-[11px] text-[#4F566F]">
                        {cv.fileSize} • {cv.uploadedAt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveCv(cv.id)}
                      aria-label={`Hapus berkas ${cv.fileName}`}
                      className="inline-flex min-h-[36px] shrink-0 items-center rounded border border-[#E6DEC8] bg-white px-2.5 text-[11px] font-semibold text-[#4F566F] transition-colors hover:border-[#A62626] hover:text-[#A62626]"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {runError && (
          <div
            role="alert"
            className="mt-3 rounded-md border border-[#A62626] bg-[#FDF2F2] px-3 py-2 text-xs font-medium text-[#A62626]"
          >
            {runError}
          </div>
        )}

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleRunClick}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#232C4A] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#33395B] active:bg-[#192038] disabled:opacity-60"
        >
          {isSubmitting
            ? "Mengunggah & Menjalankan Agen AI..."
            : `Jalankan Agen AI (${uploadedCvs.length} CV)`}
        </button>
      </section>
    </div>
  );
}
