"use client";

import { useState } from "react";
import { KXLens } from "@/components/KXLens";
import { useSiteLanguage } from "@/lib/i18n/use-language";

const COPY = {
  en: { title: "A page title goes here", desc: "A concise description that helps a searcher decide to visit.", labelTitle: "Title", labelDesc: "Description", lens: "Search result preview" },
  ar: { title: "عنوان صفحتك هنا", desc: "وصف مختصر يقنع الباحث يدخل", labelTitle: "العنوان", labelDesc: "الوصف", lens: "شكل نتيجة البحث" },
  ur: { title: "آپ کے صفحے کا عنوان", desc: "مختصر وضاحت جو تلاش کرنے والے کو آنے کی وجہ دے", labelTitle: "عنوان", labelDesc: "تفصیل", lens: "تلاش کا نتیجہ" },
};

export function SerpPreview() {
  const language = useSiteLanguage();
  const copy = COPY[language];
  const [title, setTitle] = useState(copy.title);
  const [desc, setDesc] = useState(copy.desc);
  return (
    <KXLens kind="demo" title={copy.lens}>
      <form className="kx-serp-fields" onSubmit={(event) => event.preventDefault()}>
        <label>
          {copy.labelTitle}
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={70} dir="auto" />
          <small>{title.length}/70</small>
        </label>
        <label>
          {copy.labelDesc}
          <textarea value={desc} onChange={(event) => setDesc(event.target.value)} maxLength={160} rows={3} dir="auto" />
          <small>{desc.length}/160</small>
        </label>
      </form>
      <article className="kx-serp" aria-live="polite">
        <small dir="ltr">example.com › page</small>
        <h3 dir="auto">{title}</h3>
        <p dir="auto">{desc}</p>
      </article>
    </KXLens>
  );
}
