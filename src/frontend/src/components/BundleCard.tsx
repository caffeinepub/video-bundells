import { Badge } from "@/components/ui/badge";
import { Play, Tag } from "lucide-react";
import { getBundleThumbnail } from "../hooks/useQueries";
import type { Public } from "../hooks/useQueries";

interface BundleCardProps {
  bundle: Public;
  index: number;
  onClick: (id: string) => void;
}

export function BundleCard({ bundle, index, onClick }: BundleCardProps) {
  const thumbnail = getBundleThumbnail(bundle);
  const ocid = `browse.bundle.card.${index}`;

  return (
    <button
      type="button"
      data-ocid={ocid}
      onClick={() => onClick(bundle.id)}
      className="group relative flex flex-col bg-card border border-border rounded-lg overflow-hidden card-glow text-left w-full"
    >
      <span className="amber-slash" />

      <div className="relative aspect-video bg-muted overflow-hidden">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={bundle.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-background">
            <Play className="w-10 h-10 text-primary/40" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-2 right-2 bg-black/70 text-foreground text-xs px-2 py-0.5 rounded font-medium">
          {bundle.videos.length} video{bundle.videos.length !== 1 ? "s" : ""}
        </div>
      </div>

      <div className="flex flex-col gap-2 p-4 flex-1">
        <h3 className="font-display font-semibold text-base text-foreground line-clamp-1 group-hover:text-primary transition-colors">
          {bundle.title}
        </h3>
        {bundle.description && (
          <p className="text-muted-foreground text-sm line-clamp-2 leading-relaxed">
            {bundle.description}
          </p>
        )}
        {bundle.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-auto pt-1">
            {bundle.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs px-2 py-0 h-5 bg-accent/60 text-muted-foreground border-0"
              >
                <Tag className="w-2.5 h-2.5 mr-1" />
                {tag}
              </Badge>
            ))}
            {bundle.tags.length > 3 && (
              <Badge
                variant="secondary"
                className="text-xs px-2 py-0 h-5 bg-accent/60 text-muted-foreground border-0"
              >
                +{bundle.tags.length - 3}
              </Badge>
            )}
          </div>
        )}
      </div>
    </button>
  );
}
