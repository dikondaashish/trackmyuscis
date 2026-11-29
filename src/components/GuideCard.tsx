import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo, type PhotoAsset } from "@/components/ui/Photo";
import { card, focusRing } from "@/lib/ui";

export type GuideCardItem = { href: string; title: string; summary: string; photo: PhotoAsset; meta: string };

/**
 * A guide as a linked card: cover photo, what it has, title and one line. `featured` lays it
 * out wide (photo beside the text from 768px) for the first card of a catalog.
 */
export function GuideCard({ guide, featured = false, preload = false }: { guide: GuideCardItem; featured?: boolean; preload?: boolean }) {
  return (
    <Link
      href={guide.href}
      className={`${card} reveal group flex h-full flex-col overflow-hidden transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-1 hover:border-blue/50 hover:shadow-[0_18px_40px_-28px_rgb(16_34_61/0.45)] motion-reduce:hover:translate-y-0 ${focusRing} ${featured ? "md:grid md:grid-cols-2" : ""}`}
    >
      <Photo
        photo={guide.photo}
        zoomOnHover
        preload={preload}
        sizes={featured ? "(min-width: 1280px) 608px, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
        className={featured ? "aspect-[16/10] md:aspect-auto md:h-full md:min-h-72" : "aspect-[16/10]"}
      />
      <span className={`flex flex-1 flex-col ${featured ? "p-6 sm:p-8 md:justify-center" : "p-5 sm:p-6"}`}>
        <span className="self-start rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue">{guide.meta}</span>
        <span className={`mt-4 block text-midnight transition-colors duration-200 group-hover:text-blue ${featured ? "text-h2" : "text-title"}`}>
          {guide.title}
        </span>
        <span className={`mt-2 block text-slate ${featured ? "text-lead" : "text-body"}`}>{guide.summary}</span>
        <span className={`inline-flex items-center gap-1.5 text-small font-semibold text-blue ${featured ? "mt-6" : "mt-auto pt-5"}`}>
          Read guide
          <ArrowRight aria-hidden className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </span>
    </Link>
  );
}
