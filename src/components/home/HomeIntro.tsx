import { InView } from "@/components/home/motion";
import { delay } from "@/components/home/delay";
import { h2, lead } from "@/lib/ui";

/** SectionIntro for the homepage: the same heading and line, rising in as they scroll into view. */
export function HomeIntro({ id, title, description }: { id: string; title: string; description?: string }) {
  return (
    <InView className="max-w-2xl">
      <h2 id={id} className={`mo-rise ${h2}`}>
        {title}
      </h2>
      {description && (
        <p className={`mo-rise mt-3 ${lead}`} style={delay(120)}>
          {description}
        </p>
      )}
    </InView>
  );
}
