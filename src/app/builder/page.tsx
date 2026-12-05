"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Download, Save, Sparkles, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { storage } from "@/lib/storage";
import { downloadPDF } from "@/lib/resume-html";
import { ResumeData, emptyResumeData } from "@/types";
import { ResumePreview } from "@/components/ResumePreview";
import { AIPanel } from "@/components/AIPanel";

function BuilderInner() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");

  const [resumeId, setResumeId] = useState<string | null>(null);
  const [title, setTitle] = useState("Untitled Resume");
  const [language, setLanguage] = useState<"en" | "uz" | "ru">("en");
  const [template, setTemplate] = useState<"modern" | "classic" | "minimal">("modern");
  const [data, setData] = useState<ResumeData>(emptyResumeData);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    if (id) {
      const r = storage.get(id);
      if (r) {
        setResumeId(r.id);
        setTitle(r.title);
        setLanguage(r.language);
        setTemplate(r.template);
        setData(r.data);
      }
    } else {
      const r = storage.create();
      setResumeId(r.id);
      router.replace(`/builder?id=${r.id}`);
    }
    setReady(true);
  }, [id, router]);

  useEffect(() => {
    if (!resumeId || !ready) return;
    const t = setTimeout(() => {
      storage.update(resumeId, { title, language, template, data });
      setSaved(new Date().toLocaleTimeString());
    }, 800);
    return () => clearTimeout(t);
  }, [resumeId, ready, title, language, template, data]);

  const update = useCallback(
    (patch: Partial<ResumeData> | ((d: ResumeData) => ResumeData)) => {
      setData((d) => (typeof patch === "function" ? patch(d) : { ...d, ...patch }));
    },
    []
  );

  function save() {
    if (!resumeId) return;
    storage.update(resumeId, { title, language, template, data });
    setSaved(new Date().toLocaleTimeString());
  }

  if (!ready) {
    return <main className="p-10 text-center text-slate-500">Loading...</main>;
  }

  return (
    <main className="h-screen flex flex-col">
      <header className="border-b bg-white px-4 py-2 flex items-center gap-3">
        <Link href="/dashboard" className="btn-ghost text-xs">
          <ArrowLeft className="w-3 h-3" />
        </Link>
        <input
          className="font-semibold bg-transparent border-b border-transparent focus:border-blue-500 outline-none px-1 min-w-0"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          className="input !w-auto text-xs"
          value={language}
          onChange={(e) => setLanguage(e.target.value as "en" | "uz" | "ru")}
        >
          <option value="en">English</option>
          <option value="uz">O&apos;zbekcha</option>
          <option value="ru">Русский</option>
        </select>
        <select
          className="input !w-auto text-xs"
          value={template}
          onChange={(e) =>
            setTemplate(e.target.value as "modern" | "classic" | "minimal")
          }
        >
          <option value="modern">Modern</option>
          <option value="classic">Classic</option>
          <option value="minimal">Minimal</option>
        </select>
        <div className="flex-1" />
        {saved && <span className="text-xs text-emerald-600">Saved {saved}</span>}
        <button className="btn-ghost text-xs" onClick={() => setAiOpen(true)}>
          <Sparkles className="w-3 h-3" /> AI
        </button>
        <button className="btn-ghost text-xs" onClick={save}>
          <Save className="w-3 h-3" /> Save
        </button>
        <button
          className="btn-primary text-xs"
          onClick={() => downloadPDF(data, title)}
        >
          <Download className="w-3 h-3" /> PDF
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <section className="w-1/2 overflow-y-auto p-4 border-r space-y-4 bg-slate-50">
          <Editor data={data} update={update} />
        </section>
        <section className="w-1/2 overflow-y-auto bg-slate-100 p-6 flex justify-center">
          <div className="w-[794px] min-h-[1123px] bg-white shadow-xl">
            <ResumePreview data={data} template={template} />
          </div>
        </section>
      </div>

      {aiOpen && (
        <AIPanel
          language={language}
          onClose={() => setAiOpen(false)}
          onGenerated={(d) => {
            update(() => d);
            setAiOpen(false);
          }}
        />
      )}
    </main>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading...</div>}>
      <BuilderInner />
    </Suspense>
  );
}

/* ============ EDITOR ============ */

function Editor({ data, update }: { data: ResumeData; update: any }) {
  const p = data.personalInfo;
  const uid = () => crypto.randomUUID();

  const F = ({ label, value, onChange, ...rest }: any) => (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
    </div>
  );

  const TA = ({ label, value, onChange, rows = 3 }: any) => (
    <div>
      <label className="label">{label}</label>
      <textarea
        className="input"
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );

  const LS = ({ title, items, field, onAdd, render }: any) => (
    <div className="card p-4">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-sm">{title}</h3>
        <button onClick={onAdd} className="text-xs text-blue-600 font-medium">
          + Add
        </button>
      </div>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-xs text-slate-500">Nothing yet.</p>}
        {items.map((item: any, i: number) => (
          <div key={item.id} className="border rounded-lg p-3 space-y-2 relative">
            <button
              onClick={() => update({ [field]: items.filter((_: any, x: number) => x !== i) })}
              className="absolute top-2 right-2 text-xs text-red-500"
            >
              Remove
            </button>
            {render(item, (patch: any) => {
              const a = [...items];
              a[i] = { ...item, ...patch };
              update({ [field]: a });
            })}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="card p-4 space-y-3">
        <h3 className="font-semibold text-sm">Personal Info</h3>
        <F label="Full name" value={p.fullName} onChange={(v: string) => update({ personalInfo: { ...p, fullName: v } })} />
        <F label="Title" value={p.title} onChange={(v: string) => update({ personalInfo: { ...p, title: v } })} />
        <div className="grid grid-cols-2 gap-2">
          <F label="Email" value={p.email} onChange={(v: string) => update({ personalInfo: { ...p, email: v } })} />
          <F label="Phone" value={p.phone} onChange={(v: string) => update({ personalInfo: { ...p, phone: v } })} />
          <F label="Location" value={p.location} onChange={(v: string) => update({ personalInfo: { ...p, location: v } })} />
          <F label="Website" value={p.website ?? ""} onChange={(v: string) => update({ personalInfo: { ...p, website: v } })} />
        </div>
        <TA label="Summary" value={p.summary} onChange={(v: string) => update({ personalInfo: { ...p, summary: v } })} rows={4} />
      </div>

      <LS
        title="Experience"
        field="experiences"
        items={data.experiences}
        onAdd={() =>
          update({
            experiences: [
              ...data.experiences,
              { id: uid(), company: "", role: "", startDate: "", endDate: "", current: false, description: "" },
            ],
          })
        }
        render={(e: any, set: any) => (
          <>
            <div className="grid grid-cols-2 gap-2">
              <F label="Role" value={e.role} onChange={(v: string) => set({ role: v })} />
              <F label="Company" value={e.company} onChange={(v: string) => set({ company: v })} />
              <F label="Start" value={e.startDate} onChange={(v: string) => set({ startDate: v })} placeholder="2022-01" />
              <F label="End" value={e.endDate} onChange={(v: string) => set({ endDate: v })} placeholder="2024-06" />
            </div>
            <label className="text-xs flex gap-1 items-center">
              <input type="checkbox" checked={e.current} onChange={(ev) => set({ current: ev.target.checked })} /> Current
            </label>
            <TA label="Description" value={e.description} onChange={(v: string) => set({ description: v })} />
          </>
        )}
      />

      <LS
        title="Education"
        field="education"
        items={data.education}
        onAdd={() =>
          update({
            education: [
              ...data.education,
              { id: uid(), institution: "", degree: "", field: "", startDate: "", endDate: "" },
            ],
          })
        }
        render={(e: any, set: any) => (
          <div className="grid grid-cols-2 gap-2">
            <F label="Institution" value={e.institution} onChange={(v: string) => set({ institution: v })} />
            <F label="Degree" value={e.degree} onChange={(v: string) => set({ degree: v })} />
            <F label="Field" value={e.field} onChange={(v: string) => set({ field: v })} />
            <F label="Start" value={e.startDate} onChange={(v: string) => set({ startDate: v })} />
            <F label="End" value={e.endDate} onChange={(v: string) => set({ endDate: v })} />
          </div>
        )}
      />

      <LS
        title="Skills"
        field="skills"
        items={data.skills}
        onAdd={() => update({ skills: [...data.skills, { id: uid(), name: "", level: 3 }] })}
        render={(s: any, set: any) => (
          <div className="grid grid-cols-[1fr_120px] gap-2">
            <F label="Skill" value={s.name} onChange={(v: string) => set({ name: v })} />
            <F
              label="Level 1-5"
              type="number"
              value={String(s.level)}
              onChange={(v: string) => set({ level: Math.max(1, Math.min(5, Number(v) || 1)) })}
            />
          </div>
        )}
      />

      <LS
        title="Languages"
        field="languages"
        items={data.languages}
        onAdd={() => update({ languages: [...data.languages, { id: uid(), name: "", level: "" }] })}
        render={(l: any, set: any) => (
          <div className="grid grid-cols-2 gap-2">
            <F label="Language" value={l.name} onChange={(v: string) => set({ name: v })} />
            <F label="Level" value={l.level} onChange={(v: string) => set({ level: v })} placeholder="Native / B2 / C1" />
          </div>
        )}
      />
    </>
  );
}