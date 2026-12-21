"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Settings,
    Layers,
    Star,
    Users,
    LogOut,
    FileText,
    UserCog,
    Image as ImageIcon,
    Home,
    Compass,
    HelpCircle,
    Briefcase,
    Sparkles,
    Mail,
    Type,
    MonitorPlay,
    Info,
    Inbox,
    ChevronDown,
    PanelBottom,
    type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";

interface MenuItem {
    name: string;
    href: string;
    icon: LucideIcon;
}

interface MenuGroup {
    id: string;
    label: string;
    items: MenuItem[];
}

const overviewItem: MenuItem = {
    name: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
};

const menuGroups: MenuGroup[] = [
    {
        id: "core-pages",
        label: "Core Pages",
        items: [
            { name: "Landing Page", href: "/dashboard/landing", icon: Home },
            { name: "About Us Page", href: "/dashboard/about", icon: Info },
            { name: "Contact Us", href: "/dashboard/contact", icon: Mail },
            { name: "Footer", href: "/dashboard/footer", icon: PanelBottom },
        ],
    },
    {
        id: "solutions-portfolio",
        label: "Solutions & Portfolio",
        items: [
            { name: "Solution Overview", href: "/dashboard/solution-overview", icon: Layers },
            { name: "Solution Pages", href: "/dashboard/solutions", icon: Compass },
            { name: "Case Studies", href: "/dashboard/case-studies", icon: Briefcase },
            { name: "Services", href: "/dashboard/services", icon: Layers },
            { name: "Mockup Templates", href: "/dashboard/mockups", icon: MonitorPlay },
        ],
    },
    {
        id: "insight-assets",
        label: "Insight & Assets",
        items: [
            { name: "Insight Overview", href: "/dashboard/insight-overview", icon: Sparkles },
            { name: "Blog", href: "/dashboard/blog", icon: FileText },
            { name: "FAQ Manager", href: "/dashboard/faq", icon: HelpCircle },
            { name: "Media Library", href: "/dashboard/media", icon: ImageIcon },
        ],
    },
    {
        id: "clients-proof",
        label: "Clients & Proof",
        items: [
            { name: "Our Client Page", href: "/dashboard/our-client", icon: Users },
            { name: "Clients", href: "/dashboard/clients", icon: Users },
            { name: "Testimonials", href: "/dashboard/testimonials", icon: Star },
        ],
    },
    {
        id: "crm-leads",
        label: "CRM / Leads",
        items: [
            { name: "Inquiry Leads", href: "/dashboard/leads", icon: Inbox },
        ],
    },
    {
        id: "system-design",
        label: "System & Design",
        items: [
            { name: "Typography", href: "/dashboard/typography", icon: Type },
            { name: "Users", href: "/dashboard/users", icon: UserCog },
            { name: "Settings", href: "/dashboard/settings", icon: Settings },
        ],
    },
];

function isItemActive(pathname: string, href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        for (const group of menuGroups) {
            if (group.items.some((item) => isItemActive(pathname, item.href))) {
                initial[group.id] = true;
            }
        }
        return initial;
    });

    useEffect(() => {
        setOpenGroups((prev) => {
            const next = { ...prev };
            let changed = false;
            for (const group of menuGroups) {
                if (group.items.some((item) => isItemActive(pathname, item.href)) && !next[group.id]) {
                    next[group.id] = true;
                    changed = true;
                }
            }
            return changed ? next : prev;
        });
    }, [pathname]);

    const toggleGroup = (groupId: string) => {
        setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
    };

    const handleLogout = async () => {
        await logout();
        router.replace("/login");
        router.refresh();
    };

    const isOverviewActive = isItemActive(pathname, overviewItem.href);

    return (
        <aside className="w-64 bg-zinc-900 border-r border-white/10 h-screen fixed left-0 top-0 flex flex-col z-40">
            <div className="p-6 h-16 shrink-0 flex items-center border-b border-white/10">
                <Link href="/dashboard" className="relative h-8 w-32">
                    <Image
                        src="/logo-white.png"
                        alt="MING Admin"
                        fill
                        className="object-contain object-left"
                        priority
                    />
                </Link>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2" aria-label="Dashboard Navigation">
                <Link
                    href={overviewItem.href}
                    className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        isOverviewActive
                            ? "bg-brand/10 text-brand"
                            : "text-gray-400 hover:text-white hover:bg-white/5"
                    )}
                >
                    <overviewItem.icon className={cn("w-5 h-5 shrink-0", isOverviewActive ? "text-brand" : "text-gray-500")} />
                    {overviewItem.name}
                </Link>

                <div className="pt-1 space-y-1.5">
                    {menuGroups.map((group) => {
                        const isOpen = Boolean(openGroups[group.id]);
                        const hasActive = group.items.some((item) => isItemActive(pathname, item.href));

                        return (
                            <div key={group.id} className="pt-1 border-t border-white/5 first:border-t-0">
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(group.id)}
                                    aria-expanded={isOpen}
                                    className={cn(
                                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-semibold uppercase tracking-wider transition-colors",
                                        hasActive ? "text-brand/90" : "text-gray-500 hover:text-gray-300"
                                    )}
                                >
                                    <span>{group.label}</span>
                                    <ChevronDown
                                        className={cn(
                                            "w-3.5 h-3.5 transition-transform duration-200",
                                            isOpen ? "rotate-0" : "-rotate-90"
                                        )}
                                    />
                                </button>

                                <div
                                    aria-hidden={!isOpen}
                                    className={cn(
                                        "grid transition-[grid-template-rows,opacity] duration-250 ease-out",
                                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 pointer-events-none"
                                    )}
                                >
                                    <div className="overflow-hidden">
                                        <div className="mt-0.5 flex flex-col gap-0.5 pb-1">
                                            {group.items.map((item) => {
                                                const isActive = isItemActive(pathname, item.href);
                                                return (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        tabIndex={isOpen ? undefined : -1}
                                                        className={cn(
                                                            "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                                                            isActive
                                                                ? "bg-brand/10 text-brand"
                                                                : "text-gray-400 hover:text-white hover:bg-white/5"
                                                        )}
                                                    >
                                                        <item.icon
                                                            className={cn(
                                                                "w-4 h-4 shrink-0",
                                                                isActive ? "text-brand" : "text-gray-500"
                                                            )}
                                                        />
                                                        <span className="truncate">{item.name}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </nav>

            <div className="p-4 shrink-0 border-t border-white/10">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
                >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
