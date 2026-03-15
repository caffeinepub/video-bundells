import { Loader2, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getYouTubeVideoId } from "../hooks/useQueries";
import type { Public__1 } from "../hooks/useQueries";

interface VideoPlayerProps {
  video: Public__1 | null;
  onVideoEnd?: () => void;
}

export function VideoPlayer({ video, onVideoEnd }: VideoPlayerProps) {
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset loading state when video changes
  useEffect(() => {
    setLoading(true);
  }, [video?.id]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube.com") return;
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data.event === "onStateChange" && data.info === 0) {
          onVideoEnd?.();
        }
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onVideoEnd]);

  if (!video) {
    return (
      <div className="relative aspect-video bg-card flex items-center justify-center rounded-lg border border-border">
        <div className="text-center">
          <Play className="w-16 h-16 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">
            Select a video to play
          </p>
        </div>
      </div>
    );
  }

  const isYouTube = video.url ? !!getYouTubeVideoId(video.url) : false;
  const ytId = video.url ? getYouTubeVideoId(video.url) : null;

  const embedUrl = ytId
    ? `https://www.youtube.com/embed/${ytId}?enablejsapi=1&autoplay=1&rel=0&modestbranding=1&origin=${encodeURIComponent(window.location.origin)}`
    : null;

  const directVideoUrl = video.blob
    ? video.blob.getDirectURL()
    : video.url || null;

  return (
    <div data-ocid="bundle_detail.player" className="space-y-3">
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-border">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-card z-10">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {isYouTube && embedUrl ? (
          <iframe
            key={video.id}
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            onLoad={() => setLoading(false)}
            title={video.title}
          />
        ) : directVideoUrl ? (
          <video
            key={video.id}
            ref={videoRef}
            src={directVideoUrl}
            className="w-full h-full object-contain"
            controls
            autoPlay
            onCanPlay={() => setLoading(false)}
            onEnded={onVideoEnd}
          >
            <track kind="captions" />
          </video>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Video unavailable</p>
          </div>
        )}
      </div>

      <div className="px-1">
        <h3 className="font-display font-semibold text-lg text-foreground leading-tight">
          {video.title}
        </h3>
        {video.description && (
          <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
            {video.description}
          </p>
        )}
      </div>
    </div>
  );
}
