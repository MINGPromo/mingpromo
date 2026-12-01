"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Save, Image as ImageIcon, FolderOpen, MessageSquareQuote } from "lucide-react";
import { createClient, updateClient, deleteClient } from "@/app/actions/clients";
import { MediaPickerModal } from "@/components/dashboard/media-picker-modal";
import Image from "next/image";

interface Client {
    id: string;
    name: string;
    industry?: string | null;
    logoUrl: string;
    order?: number;
    isActive?: boolean;
    showOnLanding?: boolean;
    _count?: { testimonials: number };
}

export function ClientManager({ initialClients }: { initialClients: Client[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Client | null>(null);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        industry: "",
        logoUrl: "",
        order: "0",
        isActive: true,
        showOnLanding: true,
    });

    const openCreateModal = () => {
        setEditingItem(null);
        setFormData({
            name: "",
            industry: "",
            logoUrl: "https://placehold.co/200x80/202020/FFFFFF?text=LOGO",
            order: String(initialClients.length),
            isActive: true,
            showOnLanding: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (item: Client) => {
        setEditingItem(item);
        setFormData({
            name: item.name,
            industry: item.industry ?? "",
            logoUrl: item.logoUrl,
            order: String(item.order ?? 0),
            isActive: item.isActive ?? true,
            showOnLanding: item.showOnLanding ?? true,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append("name", formData.name);
        data.append("industry", formData.industry);
        data.append("logoUrl", formData.logoUrl);
        data.append("order", formData.order);
        data.append("isActive", String(formData.isActive));
        data.append("showOnLanding", String(formData.showOnLanding));

        try {
            if (editingItem) {
                await updateClient(editingItem.id, data);
            } else {
                await createClient(data);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to save", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this client?")) {
            await deleteClient(id);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Client Master Data</h1>
                    <p className="text-gray-400">Kelola partner & logo client untuk marquee Landing Page serta relasi Testimonial.</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-brand text-black px-4 py-2.5 rounded-xl font-medium hover:bg-white transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add Client
                </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {initialClients.map((item) => (
                    <div key={item.id} className="bg-zinc-900 border border-white/10 rounded-2xl p-4 group hover:border-brand/30 transition-colors flex flex-col items-center text-center">
                        <div className="w-full aspect-[3/2] bg-white/5 rounded-xl mb-3 relative overflow-hidden flex items-center justify-center p-4">
                            <div className="relative w-full h-full grayscale group-hover:grayscale-0 transition-all opacity-75 group-hover:opacity-100">
                                <Image
                                    src={item.logoUrl}
                                    alt={item.name}
                                    fill
                                    className="object-contain"
                                    unoptimized
                                />
                            </div>
                        </div>

                        <h3 className="text-white font-medium text-sm truncate w-full px-2">{item.name}</h3>
                        {item.industry && <p className="text-[11px] text-gray-500 truncate w-full px-2 mt-0.5">{item.industry}</p>}

                        <div className="flex flex-wrap items-center justify-center gap-1.5 my-2.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${item.isActive !== false ? "bg-emerald-500/15 text-emerald-400" : "bg-zinc-800 text-gray-400"}`}>
                                {item.isActive !== false ? "Aktif" : "Nonaktif"}
                            </span>
                            {item.showOnLanding !== false && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand/15 text-brand">
                                    Landing
                                </span>
                            )}
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-gray-300">
                                <MessageSquareQuote className="w-3 h-3" /> {item._count?.testimonials ?? 0}
                            </span>
                        </div>

                        <div className="flex gap-2 w-full mt-auto">
                            <button
                                onClick={() => openEditModal(item)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
                            >
                                <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl"
                        >
                            <form onSubmit={handleSubmit}>
                                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-zinc-900">
                                    <h2 className="text-xl font-bold text-white">
                                        {editingItem ? "Edit Client" : "Add New Client"}
                                    </h2>
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Company Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                                placeholder="e.g. Tokopedia"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-400 mb-1">Industry (Opsional)</label>
                                            <input
                                                type="text"
                                                value={formData.industry}
                                                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-brand/50"
                                                placeholder="e.g. E-Commerce / FMCG"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">Logo URL</label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.logoUrl}
                                                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                                                    className="w-full bg-black/50 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-white focus:outline-none focus:border-brand/50 font-mono text-sm"
                                                    placeholder="https://..."
                                                />
                                            </div>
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

                                    {formData.logoUrl && (
                                        <div className="bg-white/5 rounded-lg p-4 flex flex-col items-center">
                                            <span className="text-xs text-gray-500 mb-2">Preview</span>
                                            <div className="relative w-32 h-16">
                                                <Image
                                                    src={formData.logoUrl}
                                                    alt="Preview"
                                                    fill
                                                    className="object-contain"
                                                    unoptimized
                                                />
                                            </div>
                                        </div>
                                    )}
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
                                        {loading ? "Saving..." : <><Save className="w-4 h-4" /> Save Client</>}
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
                onSelect={(url) => setFormData((prev) => ({ ...prev, logoUrl: url }))}
                title="Choose Client Logo"
            />
        </div>
    );
}
