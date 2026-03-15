import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Globe,
  Loader2,
  Lock,
  Pencil,
  Play,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  getVideoThumbnail,
  useDeleteBundle,
  useGetBundle,
  useRemoveVideo,
} from "../hooks/useQueries";
import type { Public__1 } from "../hooks/useQueries";
import { AddVideoModal } from "./AddVideoModal";
import { CreateBundleModal } from "./CreateBundleModal";
import { VideoPlayer } from "./VideoPlayer";

interface BundleDetailPageProps {
  bundleId: string;
  onBack: () => void;
}

export function BundleDetailPage({ bundleId, onBack }: BundleDetailPageProps) {
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);

  const { data: bundle, isLoading } = useGetBundle(bundleId);
  const deleteBundle = useDeleteBundle();
  const removeVideo = useRemoveVideo();
  const { identity } = useInternetIdentity();

  const sortedVideos: Public__1[] = bundle
    ? [...bundle.videos].sort(
        (a, b) => Number(a.orderIndex) - Number(b.orderIndex),
      )
    : [];

  const activeVideo = sortedVideos[activeVideoIndex] ?? null;

  const isOwner =
    identity && bundle
      ? bundle.owner.toString() === identity.getPrincipal().toString()
      : false;

  const handleVideoEnd = () => {
    if (activeVideoIndex < sortedVideos.length - 1) {
      setActiveVideoIndex((i) => i + 1);
    }
  };

  const handleDeleteBundle = async () => {
    try {
      await deleteBundle.mutateAsync(bundleId);
      toast.success("Bundle deleted");
      onBack();
    } catch {
      toast.error("Failed to delete bundle");
    }
  };

  const handleRemoveVideo = async (videoId: string) => {
    try {
      await removeVideo.mutateAsync({ bundleId, videoId });
      toast.success("Video removed");
      setDeletingVideoId(null);
      setActiveVideoIndex(0);
    } catch {
      toast.error("Failed to remove video");
    }
  };

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
          </div>
          <div className="space-y-3">
            {["s1", "s2", "s3", "s4"].map((k) => (
              <Skeleton key={k} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!bundle) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
        <p className="text-muted-foreground">Bundle not found</p>
        <Button variant="ghost" onClick={onBack} className="mt-4">
          Go Back
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 gap-4">
        <Button
          data-ocid="bundle_detail.back_button"
          variant="ghost"
          onClick={onBack}
          className="gap-2 -ml-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {isOwner && (
          <div className="flex items-center gap-2">
            <Button
              data-ocid="bundle_detail.add_video_button"
              size="sm"
              onClick={() => setShowAddVideo(true)}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="w-4 h-4" />
              Add Video
            </Button>
            <Button
              data-ocid="bundle_detail.edit_button"
              variant="outline"
              size="sm"
              onClick={() => setShowEditModal(true)}
              className="gap-2 border-border"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </Button>
            <Button
              data-ocid="bundle_detail.delete_button"
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
              className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
        )}
      </div>

      <div className="mb-6">
        <div className="flex items-start gap-3 flex-wrap">
          <h1 className="font-display font-bold text-3xl text-foreground flex-1 min-w-0">
            {bundle.title}
          </h1>
          <Badge
            variant="outline"
            className="shrink-0 gap-1.5 text-xs border-border"
          >
            {bundle.isPublic ? (
              <>
                <Globe className="w-3 h-3" /> Public
              </>
            ) : (
              <>
                <Lock className="w-3 h-3" /> Private
              </>
            )}
          </Badge>
        </div>
        {bundle.description && (
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed max-w-2xl">
            {bundle.description}
          </p>
        )}
        {bundle.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {bundle.tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs gap-1 bg-accent/60 border-0"
              >
                <Tag className="w-2.5 h-2.5" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <VideoPlayer video={activeVideo} onVideoEnd={handleVideoEnd} />
        </div>

        <div className="space-y-2">
          <h2 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-3">
            Playlist · {sortedVideos.length} videos
          </h2>

          {sortedVideos.length === 0 ? (
            <div className="border border-dashed border-border rounded-lg p-6 text-center">
              <Play className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No videos yet</p>
              {isOwner && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowAddVideo(true)}
                  className="mt-2 text-primary"
                >
                  Add the first video
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin pr-1">
              {sortedVideos.map((video, i) => {
                const thumb = getVideoThumbnail(video);
                const isActive = i === activeVideoIndex;
                return (
                  <button
                    type="button"
                    key={video.id}
                    data-ocid={`bundle_detail.playlist_item.${i + 1}`}
                    className={`relative flex gap-3 p-2 rounded-lg cursor-pointer transition-colors group w-full text-left ${
                      isActive
                        ? "bg-primary/10 border border-primary/30"
                        : "border border-transparent hover:bg-card hover:border-border"
                    }`}
                    onClick={() => setActiveVideoIndex(i)}
                  >
                    <span className="amber-slash" />
                    <div className="relative w-20 aspect-video rounded-md overflow-hidden bg-muted shrink-0">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-4 h-4 text-muted-foreground/40" />
                        </div>
                      )}
                      {isActive && (
                        <div className="absolute inset-0 bg-primary/30 flex items-center justify-center">
                          <Play className="w-3 h-3 text-primary fill-primary" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-center gap-0.5">
                      <span
                        className={`text-xs font-medium line-clamp-2 leading-tight ${isActive ? "text-primary" : "text-foreground"}`}
                      >
                        {i + 1}. {video.title}
                      </span>
                      {video.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {video.description}
                        </span>
                      )}
                    </div>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingVideoId(video.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:text-destructive shrink-0"
                        aria-label="Remove video"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <CreateBundleModal
        open={showEditModal}
        onOpenChange={setShowEditModal}
        editBundle={bundle}
      />

      <AddVideoModal
        open={showAddVideo}
        onOpenChange={setShowAddVideo}
        bundleId={bundleId}
        currentVideoCount={sortedVideos.length}
      />

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Bundle?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete &ldquo;{bundle.title}&rdquo; and all
              its videos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="bundle_detail.cancel_button"
              className="border-border"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBundle}
              disabled={deleteBundle.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteBundle.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deletingVideoId}
        onOpenChange={(v) => !v && setDeletingVideoId(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Remove Video?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This video will be removed from the bundle.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deletingVideoId && handleRemoveVideo(deletingVideoId)
              }
              disabled={removeVideo.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {removeVideo.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
