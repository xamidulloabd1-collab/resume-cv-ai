"use client";
import { ResumeData, Experience, Education, Skill, LanguageItem } from "@/types";

export function ResumePreview({
  data,
  template,
}: {
  data: ResumeData;
  template: "modern" | "classic" | "minimal";
}) {
  const p = data.personalInfo;
  const accent =
    template === "classic" ? "#111" : template === "minimal" ? "#475569" : "#2563eb";

  const S = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="mb-4">
      <div
        className="text-xs font-bold uppercase tracking-wide border-b pb-1 mb-2"
        style={{ color: accent, borderColor: "#e2e8f0" }}
      >
        {title}
      </div>
      {children}
    </div>
  );

  return (
    <div className="p-10 text-[11pt] leading-relaxed text-slate-900">
      <div className="border-b-4 pb-3 mb-4" style={{ borderColor: accent }}>
        <h1 className="text-3xl font-bold">{p.fullName || "Your Name"}</h1>
        {p.title && (
          <div className="text-sm font-medium mt-1" style={{ color: accent }}>
            {p.title}
          </div>
        )}
        <div className="text-xs text-slate-600 mt-2">
          {[p.email, p.phone, p.location, p.website].filter(Boolean).join("  •  ")}
        </div>
      </div>

      {p.summary && (
        <S title="Summary">
          <p className="whitespace-pre-wrap">{p.summary}</p>
        </S>
      )}

      {data.experiences.length > 0 && (
        <S title="Experience">
          {data.experiences.map((e: Experience) => (
            <div key={e.id} className="mb-3">
              <div className="flex justify-between font-semibold">
                <span>
                  {e.role} — {e.company}
                </span>
                <span className="text-xs text-slate-600 font-normal">
                  {e.startDate} — {e.current ? "Present" : e.endDate}
                </span>
              </div>
              {e.description && (
                <p className="text-slate-700 whitespace-pre-wrap mt-1">{e.description}</p>
              )}
            </div>
          ))}
        </S>
      )}

      {data.education.length > 0 && (
        <S title="Education">
          {data.education.map((e: Education) => (
            <div key={e.id} className="mb-2">
              <div className="flex justify-between font-semibold">
                <span>
                  {e.degree}
                  {e.field ? `, ${e.field}` : ""}
                </span>
                <span className="text-xs text-slate-600 font-normal">
                  {e.startDate} — {e.endDate}
                </span>
              </div>
              <div className="text-slate-700 text-sm">{e.institution}</div>
            </div>
          ))}
        </S>
      )}

      {data.skills.length > 0 && (
        <S title="Skills">
          <div className="flex flex-wrap gap-2">
            {data.skills.map((s: Skill) => (
              <span
                key={s.id}
                className="text-xs bg-slate-100 px-2 py-1 rounded"
                style={{ color: accent }}
              >
                {s.name}
              </span>
            ))}
          </div>
        </S>
      )}

      {data.languages.length > 0 && (
        <S title="Languages">
          <div className="flex flex-wrap gap-2">
            {data.languages.map((l: LanguageItem) => (
              <span key={l.id} className="text-xs bg-slate-100 px-2 py-1 rounded">
                {l.name}
                {l.level ? ` • ${l.level}` : ""}
              </span>
            ))}
          </div>
        </S>
      )}
    </div>
  );
}