import type { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { ImageEditorProvider } from "@/components/dashboard/image-editor-provider";
import { requireDashboardUser } from "@/lib/dashboard-auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    try {
        await requireDashboardUser();
    } catch {
        redirect("/login");
    }

    return (
        <ImageEditorProvider>
            <div className="min-h-screen bg-black text-white selection:bg-brand selection:text-black">
                <Sidebar />
                <Header />
                <main className="pl-64 pt-16 min-h-screen">
                    <div className="w-full mx-auto px-6 py-8 max-w-[1680px]">
                        {children}
                    </div>
                </main>
            </div>
        </ImageEditorProvider>
    );
}
