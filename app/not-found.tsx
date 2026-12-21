import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "404 — Page Not Found | MING Promotion",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#071318] text-white flex items-center justify-center px-6 py-16 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(0, 178, 190, 0.35), transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 207, 0, 0.2), transparent 45%)",
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-xl w-full text-center space-y-6 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-10 shadow-2xl">
        <div className="flex justify-center">
          <Image
            src="/assets/logos/logo-alt-white.png"
            alt="MING Promotion"
            width={150}
            height={42}
            className="h-10 w-auto object-contain"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold tracking-[0.22em] uppercase text-[#00b2be]">
            Error 404
          </p>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed pt-1">
            The page you are looking for may have been moved, renamed, or is no longer available.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-[#ffcf00] px-7 py-3 text-sm font-extrabold text-[#0f172a] hover:bg-[#ffd933] transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/our-solution"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            Explore Our Solutions
          </Link>
        </div>
      </div>
    </main>
  );
}
