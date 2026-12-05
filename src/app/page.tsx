import Link from "next/link";
import { Sparkles, FileText, Download, Globe, Shield } from "lucide-react";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <nav className="flex justify-between items-center mb-20">
        <div className="text-xl font-bold">CV AI</div>
        <div className="flex gap-3">
          <Link href="/dashboard" className="btn-ghost">
            Dashboard
          </Link>
          <Link href="/builder" className="btn-primary">
            Start building
          </Link>
        </div>
      </nav>

      <section className="text-center mb-24">
        <h1 className="text-5xl font-extrabold mb-4">
          Build a resume that{" "}
          <span className="text-blue-600">gets interviews</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
          AI-powered resume builder — Uzbek, Russian, English. Ishlaydi to'liq
          brauzerda, hech qanday server kerak emas.
        </p>
        <Link href="/builder" className="btn-primary text-base px-6 py-3">
          Start free <Sparkles className="w-4 h-4" />
        </Link>
      </section>

      <section className="grid md:grid-cols-4 gap-6">
        {[
          {
            i: Sparkles,
            t: "AI generation",
            d: "Describe yourself, get a resume.",
          },
          { i: FileText, t: "Smart builder", d: "Live preview, autosave." },
          { i: Download, t: "PDF export", d: "Print-ready A4." },
          { i: Globe, t: "Multi-language", d: "EN/UZ/RU." },
        ].map((f) => (
          <div key={f.t} className="card p-6">
            <f.i className="w-6 h-6 text-blue-600 mb-3" />
            <div className="font-semibold mb-1">{f.t}</div>
            <div className="text-sm text-slate-600">{f.d}</div>
          </div>
        ))}
      </section>

      <div className="mt-16 card p-6 flex items-start gap-3">
        <Shield className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
        <div className="text-sm text-slate-700">
          <strong>Maxfiylik:</strong> barcha rezyumelar faqat{" "}
          <em>sizning brauzeringizda</em> (localStorage) saqlanadi. Hech qayerga
          yuborilmaydi.
        </div>
      </div>
    </main>
  );
}