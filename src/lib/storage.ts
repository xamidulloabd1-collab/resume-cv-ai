"use client";
import { Resume, ResumeData, emptyResumeData } from "@/types";

const KEY = "cv-ai:resumes";

function read(): Resume[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Resume[]) : [];
  } catch {
    return [];
  }
}

function write(list: Resume[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export const storage = {
  list(): Resume[] {
    return read().sort((a, b) => b.updatedAt - a.updatedAt);
  },

  get(id: string): Resume | null {
    return read().find((r) => r.id === id) ?? null;
  },

  create(partial?: Partial<Resume>): Resume {
    const now = Date.now();
    const resume: Resume = {
      id: crypto.randomUUID(),
      title: partial?.title ?? "Untitled Resume",
      language: partial?.language ?? "en",
      template: partial?.template ?? "modern",
      data:
        partial?.data ?? {
          ...emptyResumeData,
          personalInfo: { ...emptyResumeData.personalInfo },
        },
      createdAt: now,
      updatedAt: now,
    };
    const list = read();
    list.push(resume);
    write(list);
    return resume;
  },

  update(id: string, patch: Partial<Resume>): Resume | null {
    const list = read();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
    write(list);
    return list[idx];
  },

  saveData(id: string, data: ResumeData): Resume | null {
    return this.update(id, { data });
  },

  remove(id: string) {
    write(read().filter((r) => r.id !== id));
  },
};