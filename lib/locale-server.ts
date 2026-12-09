import { headers } from "next/headers";

export async function getRequestLocale(): Promise<"en" | "id"> {
  const headerList = await headers();
  return headerList.get("x-ming-locale") === "id" ? "id" : "en";
}
