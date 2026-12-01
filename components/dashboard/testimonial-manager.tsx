"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Save, Quote, Star, FolderOpen, Building2 } from "lucide-react";
import { createTestimonial, updateTestimonial, deleteTestimonial } from "@/app/actions/testimonials";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import Image from "next/image";

interface ClientOption {
    id: string;
    name: string;
    logoUrl: string;
}

interface Testimonial {
    id: string;
    quote: string;
    quoteEn?: string;
    quoteId?: string;
    author: string;
    role: string;
    company: string;
    avatarUrl?: string | null;
    rating?: number;
    clientId?: string | null;
    client?: ClientOption | null;
    isActive?: boolean;
    showOnLanding?: boolean;
    order?: number;
}

export function TestimonialManager({
    initialTestimonials,
    clients = [],
}: {
    initialTestimonials: Testimonial[];
    clients?: ClientOption[];
}) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        quoteEn: "",
        quoteId: "",
        author: "",
        role: "",
        company: "",
        clientId: "",
        avatarUrl: "",
        rating: "5",
        order: "0",
        isActive: true,
        showOnLanding: true,
    });

    const openCreateModal = () => {
        setEditingItem(null);
        setFormData({
            quoteEn: "",
            quoteId: "",
            author: "",
            role: "",
            company: "",
            clientId: "",
            avatarUrl: "",
            rating: "5",
            order: String(initialTestimonials.length),
            isActive: true,
            showOnLanding: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (item: Testimonial) => {
        setEditingItem(item);
        setFormData({
            quoteEn: item.quoteEn || item.quote || "",
            quoteId: item.quoteId || "",
            author: item.author,
            role: item.role,
            company: item.company,
            clientId: item.clientId || "",
            avatarUrl: item.avatarUrl || "",
            rating: String(item.rating ?? 5),
            order: String(item.order ?? 0),
            isActive: item.isActive ?? true,
            showOnLanding: item.showOnLanding ?? true,
        });
        setIsModalOpen(true);
    };

    const handleClientChange = (nextClientId: string) => {
        const selected = clients.find((c) => c.id === nextClientId);
        setFormData((prev) => ({
            ...prev,
            clientId: nextClientId,
            company: selected ? selected.name : prev.company,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append("quoteEn", formData.quoteEn);
        data.append("quoteId", formData.quoteId);
        data.append("author", formData.author);
        data.append("role", formData.role);
        data.append("company", formData.company);
        data.append("clientId", formData.clientId);
        data.append("avatarUrl", formData.avatarUrl);
        data.append("rating", formData.rating);
        data.append("order", formData.order);
        data.append("isActive", String(formData.isActive));
        data.append("showOnLanding", String(formData.showOnLanding));

        try {
            if (editingItem) {
                await updateTestimonial(editingItem.id, data);
            } else {
                await createTestimonial(data);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to save", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this testimonial?")) {
            await deleteTestimonial(id);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Testimonials</h1>
                    <p className="text-gray-400">Kelola testimoni klien relasional untuk Landing Page & halaman Our Client.</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-brand text-black px-4 py-2.5 rounded-xl font-medium hover:bg-white transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add New
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {initialTestimonials.map((item) => {
                    const displayQuote = item.quoteEn || item.quote;
                    const displayCompany = item.client?.name || item.company;
                    const stars = Math.min(5, Math.max(1, item.rating ?? 5));
                    return (
                        <div key={item.id} className="bg-zinc-900 border border-white/10 rounded-2xl p-6 group hover:border-brand/30 transition-colors relative flex flex-col">
                            <Quote className="absolute top-6 right-6 w-8 h-8 text-white/5" />

                            <div className="flex flex-wrap items-center gap-1.5 mb-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${item.isActive !== false ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-gray-400"}`}>
                                    {item.isActive !== false ? "Aktif" : "Nonaktif"}
                                </span>
                                {item.showOnLanding !== false && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand/15 text-brand">
                                        Landing Page
                                    </span>
                                )}
                                {item.client && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-gray-300">
                                        <Building2 className="w-3 h-3 text-brand" /> {item.client.name}
                                    </span>
                                )}
                            </div>

                            <div className="mb-6 relative z-10 flex-1">
                                <p className="text-gray-300 italic mb-4 line-clamp-4">"{displayQuote}"</p>
                                <div className="flex items-center gap-3">
                                    {item.avatarUrl ? (
                                        <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/10 shrink-0">
                                            <Image src={item.avatarUrl} alt={item.author} fill className="object-cover" unoptimized />
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold text-sm shrink-0">
                                            {item.author.charAt(0)}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <div className="text-white font-medium text-sm truncate">{item.author}</div>
                                        <div className="text-xs text-gray-500 truncate">
                                            {[item.role, displayCompany].filter(Boolean).join(", ")}
                                        </div>
                                        <div className="flex items-center gap-0.5 text-amber-400 mt-1">
                                            {Array.from({ length: stars }).map((_, idx) => (
                                                <Star key={idx} className="w-3 h-3 fill-current" />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                                <button
                                    onClick={() => openEditModal(item)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
                                >
                                    <Pencil className="w-3.5 h-3.5" /> Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                                >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl my-8"
                        >
                            <form onSubmit={handleSubmit}>
                                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-zinc-900">
                                    <h2 className="text-xl font-bold text-white">
                                        {editingItem ? "Edit Testimonial" : "Add New Testimonial"}
                                    </h2>
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Relasi Client (Master Data)</label>
                                            <select
                                                value={formData.clientId}
                                                onChange={(e) => handleClientChange(e.target.value)}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                            >
                                                <option value="">— Manual / Tanpa Relasi Client —</option>
                                                {clients.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Company Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.company}
                                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Quote (EN)</label>
                                            <textarea
                                                required
                                                rows={3}
                                                value={formData.quoteEn}
                                                onChange={(e) => setFormData({ ...formData, quoteEn: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                                placeholder="What did the client say?"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Quote (ID)</label>
                                            <textarea
                                                rows={3}
                                                value={formData.quoteId}
                                                onChange={(e) => setFormData({ ...formData, quoteId: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                                placeholder="Terjemahan bahasa Indonesia (opsional)"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Author Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.author}
                                                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Role / Job Title</label>
                                            <input
                                                type="text"
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Rating (1-5)</label>
                                            <select
                                                value={formData.rating}
                                                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                            >
                                                {[5, 4, 3, 2, 1].map((n) => (
                                                    <option key={n} value={n}>{n} Bintang</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Avatar / Photo URL (Opsional)</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={formData.avatarUrl}
                                                onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                                                className="flex-1 bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50 font-mono text-sm"
                                                placeholder="https://... atau pilih dari Media Library"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setIsMediaPickerOpen(true)}
                                                className="px-3 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-gray-200 border border-white/10 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                                            >
                                                <FolderOpen className="w-4 h-4 text-brand" />
                                                Media Library
                                            </button>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 items-center">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Order</label>
                                            <input
                                                type="number"
                                                value={formData.order}
                                                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand/50"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer pt-5">
                                            <input
                                                type="checkbox"
                                                checked={formData.isActive}
                                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                                className="rounded border-white/20"
                                            />
                                            Aktif
                                        </label>
                                        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer pt-5">
                                            <input
                                                type="checkbox"
                                                checked={formData.showOnLanding}
                                                onChange={(e) => setFormData({ ...formData, showOnLanding: e.target.checked })}
                                                className="rounded border-white/20"
                                            />
                                            Tampil di Landing
                                        </label>
                                    </div>
                                </div>

                                <div className="p-6 pt-0 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-6 py-2.5 bg-brand text-black rounded-lg text-sm font-bold hover:bg-white transition-colors flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {loading ? "Saving..." : <><Save className="w-4 h-4" /> Save Testimonial</>}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <MediaPickerModal
                isOpen={isMediaPickerOpen}
                onClose={() => setIsMediaPickerOpen(false)}
                onSelect={(url) => setFormData((prev) => ({ ...prev, avatarUrl: url }))}
                title="Choose Author Avatar"
            />
        </div>
    );
}
