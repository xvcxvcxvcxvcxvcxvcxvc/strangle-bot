import { toast } from "sonner";

/** Copies text and confirms it, so a copy button never fails silently. */
export async function copyText(value: string, label: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  } catch {
    toast.error("Couldn't copy. Select the text and copy it manually.");
  }
}
