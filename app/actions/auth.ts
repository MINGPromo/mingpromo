"use server";

import { prisma } from "@/lib/db";
import { cookies, headers } from "next/headers";
import {
    createSessionToken,
    SESSION_COOKIE_NAME,
    SESSION_TTL_SECONDS,
} from "@/lib/session-token";

export async function login(formData: FormData) {
    const emailValue = formData.get("email");
    const password = formData.get("password");
    if (typeof emailValue !== "string" || typeof password !== "string" || !emailValue.trim() || !password) {
        return { error: "Email dan password wajib diisi." };
    }
    const email = emailValue.trim();

    const user = await prisma.user.findUnique({
        where: { email },
    });

    // In a real app, verify password hash here (e.g., bcrypt.compare)
    // For this demo and consistent 'admin' seed, we do direct comparison
    if (!user || user.password !== password) {
        return { error: "Invalid credentials" };
    }

    // Next supplies the request protocol for direct requests and HTTPS proxies.
    // HTTP LAN access must not receive cookies restricted to HTTPS.
    const requestHeaders = await headers();
    const secure = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase() === "https";
    const cookieStore = await cookies();
    const cookieOptions = {
        httpOnly: true,
        secure,
        sameSite: "lax" as const,
        maxAge: SESSION_TTL_SECONDS,
        path: "/",
    };
    const token = await createSessionToken(user.email);
    cookieStore.set(SESSION_COOKIE_NAME, token, cookieOptions);
    cookieStore.delete("ming_user_email");

    return { success: true };
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    cookieStore.delete("ming_user_email");
    return { success: true };
}
