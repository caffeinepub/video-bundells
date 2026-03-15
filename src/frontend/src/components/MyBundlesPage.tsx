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
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, PackageOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useDeleteBundle, useListMyBundles } from "../hooks/useQueries";
import type { Public } from "../hooks/useQueries";
import { BundleCard } from "./BundleCard";
import { CreateBundleModal } from "./CreateBundleModal";

interface MyBundlesPageProps {
  onSelectBundle: (id: string) => void;
}

export function MyBundlesPage({ onSelectBundle }: MyBundlesPageProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [editBundle, setEditBundle] = useState<Public | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: bundles, isLoading } = useListMyBundles(principal);
  const deleteBundle = useDeleteBundle();

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteBundle.mutateAsync(deletingId);
      toast.success("Bundle deleted");
      setDeletingId(null);
    } catch {
      toast.error("Failed to delete bundle");
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground">
            My <span className="text-gradient-amber">Bundles</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your video collections
          </p>
        </div>
        <Button
          data-ocid="my_bundles.create_bundle_button"
          onClick={() => {
            setEditBundle(null);
            setShowCreate(true);
          }}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="w-4 h-4" />
          Create Bundle
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {["s1", "s2", "s3"].map((k) => (
            <div key={k} className="space-y-2">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </div>
      ) : !bundles || bundles.length === 0 ? (
        <div
          data-ocid="my_bundles.empty_state"
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center mb-5">
            <PackageOpen className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h2 className="font-display font-semibold text-xl text-foreground mb-2">
            No bundles yet
          </h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Create your first video bundle to start curating collections
          </p>
          <Button
            data-ocid="create_bundle.open_modal_button"
            onClick={() => setShowCreate(true)}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="w-4 h-4" />
            Create Bundle
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {bundles.map((bundle, i) => (
            <div key={bundle.id} className="relative group/card">
              <BundleCard
                bundle={bundle}
                index={i + 1}
                onClick={onSelectBundle}
              />
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity z-10">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-background/90 border border-border"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditBundle(bundle);
                    setShowCreate(true);
                  }}
                  aria-label="Edit bundle"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-7 w-7 bg-background/90 border border-destructive/40 text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingId(bundle.id);
                  }}
                  aria-label="Delete bundle"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateBundleModal
        open={showCreate}
        onOpenChange={(v) => {
          setShowCreate(v);
          if (!v) setEditBundle(null);
        }}
        editBundle={editBundle}
      />

      <AlertDialog
        open={!!deletingId}
        onOpenChange={(v) => !v && setDeletingId(null)}
      >
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Bundle?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this bundle and all its videos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
    </main>
  );
}
