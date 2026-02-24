import { save, open } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import type { Document } from "../store/document-store";

const FILE_FILTER = {
  name: "Calcpad Document",
  extensions: ["calcpad"],
};

let currentFilePath: string | null = null;

export function getCurrentFilePath(): string | null {
  return currentFilePath;
}

export async function saveDocument(doc: Document): Promise<boolean> {
  try {
    if (!currentFilePath) {
      return await saveDocumentAs(doc);
    }
    const json = JSON.stringify(doc, null, 2);
    await writeTextFile(currentFilePath, json);
    return true;
  } catch {
    return false;
  }
}

export async function saveDocumentAs(doc: Document): Promise<boolean> {
  try {
    const path = await save({
      filters: [FILE_FILTER],
      defaultPath: `${doc.title}.calcpad`,
    });
    if (!path) return false;
    currentFilePath = path;
    const json = JSON.stringify(doc, null, 2);
    await writeTextFile(path, json);
    return true;
  } catch {
    return false;
  }
}

export async function openDocument(): Promise<Document | null> {
  try {
    const path = await open({
      filters: [FILE_FILTER],
      multiple: false,
      directory: false,
    });
    if (!path) return null;
    const content = await readTextFile(path);
    const doc = JSON.parse(content) as Document;
    currentFilePath = path;
    return doc;
  } catch {
    return null;
  }
}
