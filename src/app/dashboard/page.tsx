"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { storage } from "@/lib/storage";
import { Resume } from "@/types";
import { Plus, Trash2, FileText } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  const [list, setList] = useState<Resume[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setList(storage.list());
    setLoaded(true);
  }, []);

  function del(id: string) {
    if (!confirm("Bu rezyumeni o'chirishni tasdiqlaysizmi?")) return;
    storage.remove(id);
    setList(storage.list());
  }

  if (!loaded) {
    return <main className="p-10 text-center text-slate-500">Loading...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <Link href="/" className="text-xs text-slate-500 hover:text-blue-600">
            ← Home
          </Link>
          <h1 className="text-2xl font-bold mt-1">My Resumes</h1>
          <p className="text-sm text-slate-500">
            Saqlangan: {list.length} ta (brauzeringizda)
          </p>
        </div>
        <Link href="/builder" className="btn-primary">
          <Plus className="w-4 h-4" /> New resume
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-600 mb-4">Hali rezyume yaratmadingiz.</p>
          <Link href="/builder" className="btn-primary">
            Birinchi rezyumeni yaratish
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {list.map((r) => (
            <div
              key={r.id}
              className="card p-5 hover:border-blue-400 transition relative group"
            >
              <button
                onClick={() => del(r.id)}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition text-red-500 hover:text-red-700"
                title="O'chirish"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div
                onClick={() => router.push(`/builder?id=${r.id}`)}
                className="cursor-pointer"
              >
                <div className="font-semibold mb-1 pr-6">{r.title}</div>
                <div className="text-xs text-slate-500 uppercase">
                  {r.language} • {r.template}
                </div>
                <div className="text-xs text-slate-500 mt-3">
                  Updated {new Date(r.updatedAt).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}