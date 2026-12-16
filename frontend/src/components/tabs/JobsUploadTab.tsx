"use client";

import { useState } from "react";
import { JobPosting, UploadedCV } from "@/types/hrd";

interface JobsUploadTabProps {
  initialJob: JobPosting;
  uploadedCvs: UploadedCV[];
  onRunAgentDummy: () => void;
}

export function JobsUploadTab({
  initialJob,
  uploadedCvs,
  onRunAgentDummy,
}: JobsUploadTabProps) {
  const [title, setTitle] = useState(initialJob.title);
  const [department, setDepartment] = useState(initialJob.department);
  const [experienceLevel, setExperienceLevel] = useState(
    initialJob.experienceLevel
  );
  const [skillsInput, setSkillsInput] = useState(
    initialJob.requiredSkills.join(", ")
  );
  const [description, setDescription] = useState(initialJob.description);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Form Kriteria Lowongan */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              1. Form Lowongan & Kriteria Skill
            </h2>
            <p className="text-xs text-slate-500">
              Nantinya terhubung ke <code className="rounded bg-slate-100 px-1 py-0.5 text-indigo-600">POST /api/jobs</code>
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Komponen Dummy
          </span>
        </div>

        <form onSubmit={handleSaveJob} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Judul Posisi
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              placeholder="Contoh: Junior Frontend Engineer"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Departemen
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pengalaman Minimum
              </label>
              <input
                type="text"
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Skill Wajib (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {skillsInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                  >
                    {skill}
                  </span>
                ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Deskripsi & Catatan Rubrik Penilaian
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Simpan Kriteria Lowongan
            </button>
            {savedNotice && (
              <span className="text-xs font-medium text-emerald-600">
                ✓ Kriteria tersimpan sementara (mode dummy)
              </span>
            )}
          </div>
        </form>
      </section>

      {/* Area Multi-Upload CV */}
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs xl:col-span-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            2. Multi-Upload CV Pelamar
          </h2>
          <p className="text-xs text-slate-500">
            Nantinya terhubung ke{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-indigo-600">
              POST /api/candidates/upload
            </code>
          </p>
        </div>

        {/* Dropzone Dummy */}
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-lg text-indigo-600">
            📄
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Tarik & letakkan file CV di sini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Mendukung multi-file format PDF atau TXT (maks. 15 CV per batch)
          </p>
          <span className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            Pilih File (Placeholder Hari 1)
          </span>
        </div>

        {/* Daftar CV Dummy */}
        <div className="mt-4 flex-1">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Daftar CV Contoh ({uploadedCvs.length} file)</span>
            <span className="text-emerald-600">Siap dievaluasi</span>
          </div>
          <ul className="space-y-2">
            {uploadedCvs.map((cv) => (
              <li
                key={cv.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
              >
                <div className="truncate pr-2">
                  <p className="truncate font-medium text-slate-800">
                    {cv.fileName}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {cv.fileSize} • {cv.uploadedAt}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Siap
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onRunAgentDummy}
          className="mt-5 w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          🚀 Jalankan Evaluasi Agen AI (Lihat Trace)
        </button>
      </section>
    </div>
  );
}
