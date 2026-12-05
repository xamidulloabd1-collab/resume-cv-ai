"use client";
import { useState } from "react";
import { Sparkles, X, Loader2, AlertTriangle } from "lucide-react";
import { ResumeData } from "@/types";
import { generateResume, normalizeAI } from "@/lib/ai";

export function AIPanel({
  language,
  onClose,
  onGenerated,
}: {
  language: "en" | "uz" | "ru";
  onClose: () => void;
  onGenerated: (d: ResumeData) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setErr(null);
    try {
      const raw = await generateResume(prompt, language);
      onGenerated(normalizeAI(raw) as ResumeData);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" /> AI Generate
          </h2>
          <button onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded mb-3 flex gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            OpenAI API key <code>.env.local</code> faylida{" "}
            <code>NEXT_PUBLIC_OPENAI_API_KEY</code> sifatida sozlangan bo'lishi
            kerak.
          </span>
        </div>

        <p className="text-sm text-slate-600 mb-3">
          Describe yourself in a few sentences. Example:{" "}
          <em>"Frontend developer, 4 years React experience, Tashkent."</em>
        </p>

        <textarea
          className="input"
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="I'm a frontend developer with 4 years experience..."
        />
        {err && <p className="text-sm text-red-600 mt-2">{err}</p>}

        <div className="flex justify-end gap-2 mt-4">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            onClick={generate}
            disabled={loading || prompt.length < 10}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}{" "}
            Generate
          </button>
        </div>
      </div>
    </div>
  );
}