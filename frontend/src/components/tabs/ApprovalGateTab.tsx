"use client";

import { useState } from "react";
import { CandidateEvaluation } from "@/types/hrd";

interface ApprovalGateTabProps {
  candidates: CandidateEvaluation[];
}

export function ApprovalGateTab({ candidates }: ApprovalGateTabProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    candidates.slice(0, 3).map((c) => c.id)
  );
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(candidates.map((c) => [c.id, c.recommendedSlot]))
  );
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmedSuccess, setConfirmedSuccess] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSlotChange = (id: string, slot: string) => {
    setSelectedSlots((prev) => ({ ...prev, [id]: slot }));
  };

  const handleConfirm = () => {
    setShowConfirmModal(false);
    setConfirmedSuccess(true);
  };

  return (
    <div className="space-y-5">
      {confirmedSuccess && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div>
            <strong>Simulasi Berhasil!</strong> {selectedIds.length} kandidat
            dipilih untuk menerima undangan Google Meet & email (mode dummy).
          </div>
          <button
            type="button"
            onClick={() => setConfirmedSuccess(false)}
            className="text-xs font-semibold text-emerald-700 underline"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-bold text-slate-900">
            Terpilih: {selectedIds.length} dari {candidates.length} Kandidat Teratas
          </p>
          <p className="text-xs text-slate-500">
            Nantinya terhubung ke{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-indigo-600">
              POST /api/approvals/confirm
            </code>
          </p>
        </div>

        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={() => setShowConfirmModal(true)}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          ✓ Konfirmasi Undangan Wawancara ({selectedIds.length})
        </button>
      </div>

      {/* Daftar Kartu 5 Kandidat */}
      <div className="space-y-4">
        {candidates.map((cand, idx) => {
          const isChecked = selectedIds.includes(cand.id);
          return (
            <article
              key={cand.id}
              className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                isChecked
                  ? "border-emerald-300 ring-1 ring-emerald-200"
                  : "border-slate-200"
              }`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                {/* Kiri: Checkbox + Info Kandidat */}
                <div className="flex items-start gap-3.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(cand.id)}
                    className="mt-1 h-5 w-5 cursor-pointer rounded border-slate-300 accent-emerald-600"
                    aria-label={`Pilih ${cand.name}`}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                        #{idx + 1}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {cand.name}
                      </h3>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                        Skor AI: {cand.score}/100
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      {cand.email} • {cand.roleApplied}
                    </p>

                    {/* Badge Verifikasi */}
                    <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-medium ${
                          cand.githubVerified
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                        }`}
                      >
                        {cand.githubVerified
                          ? "✓ GitHub Terverifikasi"
                          : "⚠ GitHub Belum Terverifikasi"}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-medium ${
                          cand.linkedinVerified
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                        }`}
                      >
                        {cand.linkedinVerified
                          ? "✓ LinkedIn Valid"
                          : "⚠ LinkedIn Perlu Cek Manual"}
                      </span>
                    </div>

                    {/* Reasoning AI */}
                    <p className="mt-3 text-xs leading-relaxed text-slate-600">
                      <strong className="text-slate-800">Alasan AI:</strong>{" "}
                      {cand.reasoning}
                    </p>

                    {/* Matched Skills */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {cand.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Kanan: Dropdown Pilih Slot Jadwal */}
                <div className="w-full shrink-0 lg:w-72">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Jadwal Wawancara (Google Calendar)
                  </label>
                  <select
                    value={selectedSlots[cand.id]}
                    onChange={(e) => handleSlotChange(cand.id, e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {cand.availableSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal Konfirmasi Dummy */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Konfirmasi Pengiriman Undangan?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Anda akan menyetujui <strong>{selectedIds.length} kandidat</strong>{" "}
              terpilih. Pada versi terintegrasi backend nanti, tindakan ini akan
              membuat tautan Google Meet otomatis dan mengirim email undangan.
            </p>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Ya, Konfirmasi (Simulasi)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
