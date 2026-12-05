const SYS: Record<string, string> = {
  en: "You are a professional resume writer. Return only valid JSON.",
  uz: "Siz professional rezyume yozuvchisiz. Faqat to'g'ri JSON qaytaring.",
  ru: "Вы профессиональный составитель резюме. Возвращайте только JSON.",
};

export async function generateResume(
  prompt: string,
  language: "en" | "uz" | "ru"
) {
  const key = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  if (!key || key === "sk-...") {
    throw new Error(
      "OpenAI API key sozlanmagan. .env.local faylini tahrirlang."
    );
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYS[language] },
        {
          role: "user",
          content: `Generate a resume in ${language}. JSON schema:
{"personalInfo":{"fullName","title","email","phone","location","summary"},
"experiences":[{"company","role","startDate","endDate","current","description"}],
"education":[{"institution","degree","field","startDate","endDate"}],
"skills":[{"name","level"}],"languages":[{"name","level"}]}
Prompt: ${prompt}`,
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${err.slice(0, 200)}`);
  }

  const j = await res.json();
  const content = j.choices?.[0]?.message?.content ?? "{}";
  return JSON.parse(content);
}

export function normalizeAI(raw: any) {
  return {
    personalInfo: raw.personalInfo ?? {},
    experiences: (raw.experiences ?? []).map((e: any) => ({
      id: crypto.randomUUID(),
      ...e,
    })),
    education: (raw.education ?? []).map((e: any) => ({
      id: crypto.randomUUID(),
      ...e,
    })),
    skills: (raw.skills ?? []).map((s: any) => ({
      id: crypto.randomUUID(),
      ...s,
    })),
    languages: (raw.languages ?? []).map((l: any) => ({
      id: crypto.randomUUID(),
      ...l,
    })),
  };
}