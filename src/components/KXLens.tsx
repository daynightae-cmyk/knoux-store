"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSiteLanguage } from "@/lib/i18n/use-language";

type Kind = "shot" | "live" | "demo" | "flow" | "none";

const BADGE: Record<"en" | "ar" | "ur", Record<Kind, string>> = {
  en: { shot: "Real screenshot", live: "Live preview", demo: "Illustrative demo", flow: "How it works", none: "No preview yet" },
  ar: { shot: "لقطة حقيقية", live: "معاينة حية", demo: "توضيحي", flow: "طريقة العمل", none: "لا معاينة بعد" },
  ur: { shot: "حقیقی اسکرین شاٹ", live: "لائیو پیش منظر", demo: "وضاحتی نمونہ", flow: "طریقۂ کار", none: "ابھی پیش منظر نہیں" },
};

const W = { desktop: "100%", tablet: "768px", mobile: "390px" } as const;
const LABEL = {
  en: { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile", zoom: "Expand", close: "Close", request: "Request a preview" },
  ar: { desktop: "كمبيوتر", tablet: "تابلت", mobile: "موبايل", zoom: "تكبير", close: "إغلاق", request: "اطلب معاينة" },
  ur: { desktop: "کمپیوٹر", tablet: "ٹیبلٹ", mobile: "موبائل", zoom: "بڑا کریں", close: "بند کریں", request: "پیش منظر کی درخواست" },
} as const;

export function KXLens({ kind, title, children, bare }: { kind: Kind; title: string; children?: ReactNode; bare?: boolean }) {
  const language = useSiteLanguage();
  const copy = LABEL[language];
  const [device, setDevice] = useState<keyof typeof W>("desktop");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const stage = (
    <div className="kx-lens-stage" style={{ maxInlineSize: W[device], marginInline: "auto" }}>
      {children}
    </div>
  );

  return (
    <figure className={bare ? "kx-lens kx-lens--bare" : "kx-lens"} data-kx-zone>
      <figcaption><strong dir="auto">{title}</strong> <span className="kx-lens-badge">{BADGE[language][kind]}</span></figcaption>
      {kind === "live" && (Object.keys(W) as (keyof typeof W)[]).map((item) => (
        <button key={item} type="button" aria-pressed={device === item} onClick={() => setDevice(item)}>{copy[item]}</button>
      ))}
      {kind === "none" ? (
        <div className="kx-lens-empty"><p>{BADGE[language].none}</p><Link href="/contact">{copy.request}</Link></div>
      ) : <>{!open && stage}<button type="button" onClick={() => { setOpen(true); ref.current?.showModal(); }}>{copy.zoom}</button></>}
      <dialog ref={ref} aria-label={title} onClose={() => setOpen(false)}>
        {open && stage}
        <form method="dialog"><button type="submit">{copy.close}</button></form>
      </dialog>
    </figure>
  );
}
