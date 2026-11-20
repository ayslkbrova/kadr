import { X } from "lucide-react";
import { Tag } from "@/components/ui/chip";
import { DIMENSION_LABEL, labelFor } from "@/lib/search/vocabulary";
import { STYLE_DIMENSIONS, type StyleAttributes, type StyleDimension } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Shows what the system understood, dimension by dimension. */
export function ReadingTags({
  attributes,
  freeTerms = [],
  onRemove,
  className,
  empty = "Nothing recognised yet. Try words about light, colour or mood.",
}: {
  attributes: Partial<StyleAttributes>;
  freeTerms?: string[];
  onRemove?: (dim: StyleDimension, tag: string) => void;
  className?: string;
  empty?: string;
}) {
  const items = STYLE_DIMENSIONS.flatMap((dim) => (attributes[dim] ?? []).map((tag) => ({ dim, tag })));
  if (!items.length && !freeTerms.length) return <p className={cn("meta", className)}>{empty}</p>;

  return (
    <ul className={cn("flex flex-wrap gap-1.5", className)}>
      {items.map(({ dim, tag }) => (
        <li key={`${dim}:${tag}`}>
          <Tag detected title={DIMENSION_LABEL[dim]}>
            <span className="opacity-60">{DIMENSION_LABEL[dim]}</span> {labelFor(dim, tag)}
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(dim, tag)}
                aria-label={`Remove ${labelFor(dim, tag)}`}
                className="-mr-1 ml-0.5 grid size-4 place-items-center rounded-full hover:bg-safelight/15"
              >
                <X className="size-3" />
              </button>
            )}
          </Tag>
        </li>
      ))}
      {freeTerms.map((t) => (
        <li key={`free:${t}`}>
          <Tag title="Matched against descriptions">{t}</Tag>
        </li>
      ))}
    </ul>
  );
}
