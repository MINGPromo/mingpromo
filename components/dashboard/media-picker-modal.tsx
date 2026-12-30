"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { X, Upload, Check, Search, Loader2, Image as ImageIcon, Film } from "lucide-react";
import { getMediaFiles, uploadImage, type MediaFile } from "@/app/actions/upload";
import { UploadModal } from "@/components/dashboard/upload-modal";
import { useImageEditor } from "@/components/dashboard/image-editor-provider";
import { isMockupVideoUrl } from "@/lib/mockup-defaults";

interface MediaPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (url: string) => void;
    title?: string;
    acceptVideo?: boolean;
}

export function MediaPickerModal({
    isOpen,
    onClose,
    onSelect,
    title = "Select Media",
    acceptVideo = false,
}: MediaPickerModalProps) {
    const { editImage } = useImageEditor();
    const [files, setFiles] = useState<MediaFile[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploadingVideo, setUploadingVideo] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

    // Custom naming modal state
    const [pendingFile, setPendingFile] = useState<File | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            loadFiles();
        }
    }, [isOpen]);

    const loadFiles = async () => {
        setLoading(true);
        try {
            const data = await getMediaFiles();
            setFiles(data);
        } catch (err) {
            console.error("Failed to load media files", err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const fileList = e.target.files;
        if (!fileList || fileList.length === 0) return;

        const selected = fileList[0];
        if (fileInputRef.current) fileInputRef.current.value = "";
        setUploadError(null);

        const isVideoFile =
            selected.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(selected.name);
        if (isVideoFile) {
            if (!acceptVideo) {
                setUploadError("Hanya file gambar yang diizinkan untuk slot ini.");
                return;
            }
            setUploadingVideo(true);
            try {
                const formData = new FormData();
                formData.append("file", selected);
                const res = await fetch("/api/upload-video", { method: "POST", body: formData });
                const payload = await res.json();
                if (!res.ok || !payload.url) {
                    throw new Error(payload.error || "Gagal mengunggah video.");
                }
                const newFile: MediaFile = {
                    name: payload.name || payload.url.replace("/uploads/", ""),
                    url: payload.url,
                    size: selected.size,
                    createdAt: new Date().toISOString(),
                };
                setFiles((prev) => [newFile, ...prev]);
                setSelectedUrl(payload.url);
            } catch (err) {
                setUploadError(err instanceof Error ? err.message : "Gagal mengunggah video.");
            } finally {
                setUploadingVideo(false);
            }
            return;
        }

        const edited = await editImage(selected);
        if (!edited) return;

        if (edited.customName) {
            try {
                await handleConfirmUpload(edited.file, edited.customName);
            } catch (err) {
                console.error("Failed to upload edited image", err);
            }
            return;
        }

        setPendingFile(edited.file);
        setIsUploadModalOpen(true);
    };

    const handleConfirmUpload = async (file: File, customName: string) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("customName", customName);

        const newUrl = await uploadImage(formData);

        const newFile: MediaFile = {
            name: newUrl.replace("/uploads/", ""),
            url: newUrl,
            size: file.size,
            createdAt: new Date().toISOString(),
        };

        setFiles((prev) => [newFile, ...prev]);
        setSelectedUrl(newUrl);
    };

    const handleConfirm = () => {
        if (selectedUrl) {
            onSelect(selectedUrl);
            onClose();
        }
    };

    if (!isOpen) return null;

    const filtered = files.filter((f) => {
        if (!acceptVideo && isMockupVideoUrl(f.url)) return false;
        return f.name.toLowerCase().includes(searchQuery.toLowerCase());
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="p-5 border-b border-white/10 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-white">{title}</h2>
                        <p className="text-xs text-gray-400">
                            {acceptVideo
                                ? "Select an existing image/video or upload a new one (MP4/WebM supported)."
                                : "Select an existing image or upload a new one."}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between bg-zinc-950/40">
                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                            type="text"
                            placeholder={acceptVideo ? "Search images or videos..." : "Search images..."}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-zinc-900 border border-white/10 text-xs rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-brand/50"
                        />
                    </div>

                    <div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelected}
                            accept={acceptVideo ? "image/*,video/mp4,video/webm" : "image/*"}
                            className="hidden"
                        />
                        <button
                            type="button"
                            disabled={uploadingVideo}
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full sm:w-auto px-4 py-2 bg-brand/10 text-brand border border-brand/20 rounded-lg text-xs font-medium hover:bg-brand/20 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                            {uploadingVideo ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Upload className="w-4 h-4" />
                            )}
                            {uploadingVideo
                                ? "Uploading Video..."
                                : acceptVideo
                                  ? "Upload Image / Video"
                                  : "Upload Image"}
                        </button>
                    </div>
                </div>

                {uploadError && (
                    <div className="mx-5 mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                        {uploadError}
                    </div>
                )}

                {/* Body / Grid */}
                <div className="flex-1 overflow-y-auto p-5 custom-scrollbar min-h-[300px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-2 text-gray-400">
                            <Loader2 className="w-6 h-6 animate-spin text-brand" />
                            <span className="text-xs">Loading media library...</span>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-center">
                            <ImageIcon className="w-10 h-10 text-gray-600 mb-2" />
                            <p className="text-sm text-gray-400">No media found</p>
                            <p className="text-xs text-gray-500 mt-1">
                                {acceptVideo ? "Upload a photo or MP4/WebM video to get started" : "Upload a photo to get started"}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                            {filtered.map((file) => {
                                const isSelected = selectedUrl === file.url;
                                const isVideo = isMockupVideoUrl(file.url);
                                return (
                                    <div
                                        key={file.name}
                                        onClick={() => setSelectedUrl(file.url)}
                                        className={`group relative bg-zinc-950 border rounded-xl overflow-hidden cursor-pointer transition-all ${
                                            isSelected
                                                ? "border-brand ring-2 ring-brand/30"
                                                : "border-white/10 hover:border-white/20"
                                        }`}
                                    >
                                        <div className="aspect-square relative flex items-center justify-center p-1 bg-zinc-900/60">
                                            {isVideo ? (
                                                <>
                                                    <video
                                                        src={file.url}
                                                        muted
                                                        playsInline
                                                        preload="metadata"
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                    <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-purple-600/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow">
                                                        <Film className="w-2.5 h-2.5" /> VIDEO
                                                    </span>
                                                </>
                                            ) : (
                                                <Image
                                                    src={file.url}
                                                    alt={file.name}
                                                    fill
                                                    className="object-contain p-1"
                                                    unoptimized
                                                />
                                            )}
                                            {isSelected && (
                                                <div className="absolute top-1.5 right-1.5 p-1 bg-brand text-black rounded-full">
                                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-2 border-t border-white/5 bg-zinc-900/90">
                                            <p className="text-[11px] text-gray-200 truncate">{file.name}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-white/10 bg-zinc-900 flex items-center justify-between">
                    <div className="text-xs text-gray-400 truncate max-w-sm">
                        {selectedUrl ? (
                            <span>
                                Selected: <span className="text-white font-mono">{selectedUrl}</span>
                            </span>
                        ) : (
                            <span>No media selected</span>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-zinc-800 text-gray-300 rounded-lg text-xs font-medium hover:bg-zinc-700 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirm}
                            disabled={!selectedUrl}
                            className="px-4 py-2 bg-brand text-black rounded-lg text-xs font-semibold hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {acceptVideo ? "Use Selected Media" : "Use Selected Image"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Sub-modal: Naming & Confirm Modal */}
            <UploadModal
                isOpen={isUploadModalOpen}
                file={pendingFile}
                onClose={() => {
                    setIsUploadModalOpen(false);
                    setPendingFile(null);
                }}
                onConfirm={handleConfirmUpload}
            />
        </div>
    );
}

