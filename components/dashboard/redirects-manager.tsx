"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowRightLeft,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  createRedirectRule,
  deleteRedirectRule,
  toggleRedirectRule,
  updateRedirectRule,
} from "@/app/actions/redirects";
import { normalizeRedirectSourcePath } from "@/lib/redirects";
import type { RedirectRuleRecord } from "@/lib/redirects-server";

interface FormState {
  id: string | null;
  sourcePath: string;
  destinationPath: string;
  statusCode: 301 | 302;
  isActive: boolean;
  note: string;
}

const emptyForm: FormState = {
  id: null,
  sourcePath: "",
  destinationPath: "",
  statusCode: 301,
  isActive: true,
  note: "",
};

export function RedirectsManager({
  initialRules,
}: {
  initialRules: RedirectRuleRecord[];
}) {
  const router = useRouter();
  const [rules, setRules] = useState<RedirectRuleRecord[]>(initialRules);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rules;
    return rules.filter(
      (r) =>
        r.sourcePath.toLowerCase().includes(q) ||
        r.destinationPath.toLowerCase().includes(q) ||
        r.note.toLowerCase().includes(q)
    );
  }, [rules, search]);

  const openCreate = () => {
    setForm(emptyForm);
    setStatusMessage(null);
    setIsFormOpen(true);
  };

  const openEdit = (rule: RedirectRuleRecord) => {
    setForm({
      id: rule.id,
      sourcePath: rule.sourcePath,
      destinationPath: rule.destinationPath,
      statusCode: rule.statusCode === 302 ? 302 : 301,
      isActive: rule.isActive,
      note: rule.note,
    });
    setStatusMessage(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const payload = {
        sourcePath: form.sourcePath,
        destinationPath: form.destinationPath,
        statusCode: form.statusCode,
        isActive: form.isActive,
        note: form.note,
      };

      const res = form.id
        ? await updateRedirectRule(form.id, payload)
        : await createRedirectRule(payload);

      if (!res.success) {
        setStatusMessage({ type: "err", text: res.error });
        return;
      }

      if (form.id) {
        setRules((prev) =>
          prev.map((item) => (item.id === form.id ? res.rule : item))
        );
        setStatusMessage({
          type: "ok",
          text: `Redirect "${res.rule.sourcePath}" berhasil diperbarui.`,
        });
      } else {
        setRules((prev) => [res.rule, ...prev]);
        setStatusMessage({
          type: "ok",
          text: `Redirect "${res.rule.sourcePath}" berhasil ditambahkan.`,
        });
      }

      closeForm();
      router.refresh();
    } catch (err) {
      setStatusMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan redirect.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (rule: RedirectRuleRecord) => {
    setBusyId(rule.id);
    setStatusMessage(null);
    try {
      const res = await toggleRedirectRule(rule.id, !rule.isActive);
      if (res.success) {
        setRules((prev) =>
          prev.map((item) => (item.id === rule.id ? res.rule : item))
        );
        router.refresh();
      }
    } catch (err) {
      setStatusMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengubah status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (rule: RedirectRuleRecord) => {
    if (
      !window.confirm(
        `Hapus redirect "${rule.sourcePath}" -> "${rule.destinationPath}"?`
      )
    ) {
      return;
    }

    setBusyId(rule.id);
    setStatusMessage(null);
    try {
      const res = await deleteRedirectRule(rule.id);
      if (res.success) {
        setRules((prev) => prev.filter((item) => item.id !== rule.id));
        setStatusMessage({
          type: "ok",
          text: `Redirect "${rule.sourcePath}" dihapus.`,
        });
        router.refresh();
      }
    } catch (err) {
      setStatusMessage({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menghapus redirect.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const normalizedPreview = normalizeRedirectSourcePath(form.sourcePath);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Redirects (301 / 302)
          </h1>
          <p className="text-gray-400 text-sm">
            Kelola pengalihan URL permanen (301) untuk memindahkan halaman atau
            produk tanpa merusak indeks SEO di Google.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold text-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Redirect
        </button>
      </div>

      <div className="rounded-xl border border-teal-500/20 bg-teal-500/5 px-4 py-3 text-xs text-teal-200/90 leading-relaxed">
        <strong>Tips SEO:</strong> Rule seperti{" "}
        <code className="px-1.5 py-0.5 rounded bg-black/30 text-teal-300">
          /solutions/the-roadside/mbloc
        </code>{" "}
        &rarr;{" "}
        <code className="px-1.5 py-0.5 rounded bg-black/30 text-teal-300">
          /solutions/the-inside/mbloc
        </code>{" "}
        otomatis juga berlaku untuk versi{" "}
        <code className="px-1.5 py-0.5 rounded bg-black/30 text-teal-300">
          /id/...
        </code>{" "}
        kecuali Anda membuat rule khusus untuk{" "}
        <code className="px-1.5 py-0.5 rounded bg-black/30 text-teal-300">
          /id/...
        </code>
        . Perubahan aktif maksimal dalam 5 detik.
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-sm border ${
            statusMessage.type === "ok"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-teal-400" />
              {form.id ? "Edit Redirect Rule" : "Tambah Redirect Rule Baru"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Source Path (URL Lama) *
              </label>
              <input
                type="text"
                required
                value={form.sourcePath}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sourcePath: e.target.value }))
                }
                placeholder="/solutions/the-roadside/mbloc"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-teal-400"
              />
              {normalizedPreview && (
                <p className="mt-1 text-[11px] text-gray-400">
                  Akan disimpan sebagai:{" "}
                  <code className="text-teal-300">{normalizedPreview}</code>
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Destination Path / URL (URL Baru) *
              </label>
              <input
                type="text"
                required
                value={form.destinationPath}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    destinationPath: e.target.value,
                  }))
                }
                placeholder="/solutions/the-inside/mbloc"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                HTTP Status Code
              </label>
              <select
                value={form.statusCode}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    statusCode: Number(e.target.value) === 302 ? 302 : 301,
                  }))
                }
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
              >
                <option value={301}>301 — Permanent Redirect (Rekomendasi SEO)</option>
                <option value={302}>302 — Temporary Redirect</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={form.note}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, note: e.target.value }))
                }
                placeholder="Misal: Pindah Mbloc dari The Roadside ke The Inside"
                className="w-full rounded-xl bg-black/40 border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2.5 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                }
                className="w-4 h-4 rounded border-white/20 bg-black/40 text-teal-500 focus:ring-teal-500"
              />
              Aktifkan rule ini sekarang
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeForm}
                className="px-4 py-2 rounded-xl border border-white/10 text-sm text-gray-300 hover:bg-white/5"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors"
              >
                {isSaving
                  ? "Menyimpan..."
                  : form.id
                    ? "Simpan Perubahan"
                    : "Simpan Redirect"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari source, destination, atau catatan..."
            className="w-full rounded-xl bg-white/[0.03] border border-white/10 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-teal-400"
          />
        </div>
        <span className="text-xs text-gray-400">
          Total: {filteredRules.length} rule
        </span>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
        {filteredRules.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-400">
            {rules.length === 0
              ? "Belum ada redirect rule di CMS. Klik \"Tambah Redirect\" untuk membuat rule pertama."
              : "Tidak ada rule yang cocok dengan pencarian."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-white/[0.02] text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Source Path</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Catatan</th>
                  <th className="px-4 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRules.map((rule) => (
                  <tr
                    key={rule.id}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={busyId === rule.id}
                        onClick={() => handleToggle(rule)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                          rule.isActive
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                            : "bg-gray-500/15 border-gray-500/30 text-gray-400"
                        }`}
                      >
                        {rule.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-white">
                      {rule.sourcePath}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-teal-300">
                      <span className="inline-flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        {rule.destinationPath}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded bg-white/10 text-xs font-mono text-gray-200">
                        {rule.statusCode}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400 max-w-xs truncate">
                      {rule.note || "-"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={rule.sourcePath}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Test Redirect"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => openEdit(rule)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === rule.id}
                          onClick={() => handleDelete(rule)}
                          title="Hapus"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
