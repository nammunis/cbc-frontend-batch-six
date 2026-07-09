import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;

function normalizeSupabaseUrl(inputUrl) {
    if (!inputUrl) {
        return "";
    }

    const trimmed = String(inputUrl).trim();
    if (!trimmed) {
        return "";
    }

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    return `https://${trimmed}`;
}

const normalizedUrl = normalizeSupabaseUrl(url);

if (normalizedUrl && key) {
    supabase = createClient(normalizedUrl, key);
}

export default async function uploadFile(file) {
    if (file == null) {
        throw new Error("Please select a file to upload");
    }

    if (!normalizedUrl || !key || !supabase) {
        throw new Error("Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend .env");
    }

    try {
        new URL(normalizedUrl);
    } catch (_error) {
        throw new Error("Invalid Supabase URL. Check VITE_SUPABASE_URL in frontend .env");
    }

    const timeStamp = new Date().getTime();
    const fileName = timeStamp + "-" + file.name;

    try {
        const { error } = await supabase.storage.from("images").upload(fileName, file, {
            cacheControl: "3600",
            upsert: false
        });

        if (error) {
            throw new Error(error.message || "Failed to upload file");
        }

        const { data } = supabase.storage.from("images").getPublicUrl(fileName);

        if (!data?.publicUrl) {
            throw new Error("File uploaded but could not generate public URL");
        }

        return data.publicUrl;
    } catch (error) {
        const message = String(error?.message || "");
        const isNetworkIssue =
            message.toLowerCase().includes("failed to fetch") ||
            message.toLowerCase().includes("network") ||
            message.toLowerCase().includes("name_not_resolved");

        if (isNetworkIssue) {
            throw new Error("Cannot connect to Supabase storage. Check VITE_SUPABASE_URL (project URL), internet, and DNS.");
        }

        throw error;
    }
}

