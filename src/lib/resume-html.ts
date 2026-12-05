import { ResumeData, Experience, Education, Skill, LanguageItem } from "@/types";

const A = "#2563eb";

const S = `*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Helvetica,Arial,sans-serif;color:#111;font-size:11pt;line-height:1.5}
.header{border-bottom:3px solid ${A};padding-bottom:12px;margin-bottom:18px}
.name{font-size:24pt;font-weight:700}
.title{color:${A};font-size:12pt;margin-top:4px}
.contact{font-size:9.5pt;color:#555;margin-top:6px}
.section{margin-bottom:16px}
.st{font-size:11pt;font-weight:700;text-transform:uppercase;color:${A};border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:8px}
.row{display:flex;justify-content:space-between;font-weight:600}
.dates{color:#666;font-size:10pt;font-weight:400}
.muted{color:#555;font-size:10pt}
.skill{display:inline-block;background:#eef2ff;color:${A};padding:2px 8px;border-radius:10px;font-size:9.5pt;margin:2px}
.item{margin-bottom:10px}
@page{margin:15mm 12mm}`;

const esc = (s?: string) =>
  (s ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]!));

const rng = (a: string, b: string, cur?: boolean) =>
  `${esc(a)} — ${cur ? "Present" : esc(b)}`;

export function buildResumeHTML(d: ResumeData, title = "Resume") {
  const p = d.personalInfo ?? ({} as any);
  const contact = [p.email, p.phone, p.location, p.website]
    .filter(Boolean)
    .map(esc)
    .join("  •  ");

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${S}</style></head><body>
<div class="header"><div class="name">${esc(p.fullName) || "Your Name"}</div>
${p.title ? `<div class="title">${esc(p.title)}</div>` : ""}
${contact ? `<div class="contact">${contact}</div>` : ""}</div>
${p.summary ? `<div class="section"><div class="st">Summary</div><div>${esc(p.summary)}</div></div>` : ""}
${
  d.experiences.length
    ? `<div class="section"><div class="st">Experience</div>${d.experiences
        .map(
          (e: Experience) =>
            `<div class="item"><div class="row"><span>${esc(e.role)} — ${esc(e.company)}</span><span class="dates">${rng(e.startDate, e.endDate, e.current)}</span></div>${
              e.description
                ? `<div class="muted" style="margin-top:4px">${esc(e.description).replace(/\n/g, "<br/>")}</div>`
                : ""
            }</div>`
        )
        .join("")}</div>`
    : ""
}
${
  d.education.length
    ? `<div class="section"><div class="st">Education</div>${d.education
        .map(
          (e: Education) =>
            `<div class="item"><div class="row"><span>${esc(e.degree)}${
              e.field ? `, ${esc(e.field)}` : ""
            }</span><span class="dates">${rng(e.startDate, e.endDate)}</span></div><div class="muted">${esc(e.institution)}</div></div>`
        )
        .join("")}</div>`
    : ""
}
${
  d.skills.length
    ? `<div class="section"><div class="st">Skills</div>${d.skills
        .map((s: Skill) => `<span class="skill">${esc(s.name)}</span>`)
        .join("")}</div>`
    : ""
}
${
  d.languages.length
    ? `<div class="section"><div class="st">Languages</div>${d.languages
        .map(
          (l: LanguageItem) =>
            `<span class="skill">${esc(l.name)}${l.level ? ` • ${esc(l.level)}` : ""}</span>`
        )
        .join("")}</div>`
    : ""
}
</body></html>`;
}

export function downloadPDF(data: ResumeData, title = "Resume") {
  const html = buildResumeHTML(data, title);
  const w = window.open("", "_blank");
  if (!w) {
    alert("Pop-up bloklangan. Iltimos, ruxsat bering.");
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
  }, 400);
}