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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Globe,
  Loader2,
  Lock,
  Pencil,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useDeleteBundle, useListPublicBundles } from "../hooks/useQueries";
import type { Public } from "../hooks/useQueries";
import { CreateBundleModal } from "./CreateBundleModal";

export function ManagementPanel() {
  const [editBundle, setEditBundle] = useState<Public | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: bundles, isLoading } = useListPublicBundles();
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
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <ShieldAlert className="w-6 h-6 text-primary" />
          <h1 className="font-display font-bold text-3xl text-foreground">
            Admin <span className="text-gradient-amber">Panel</span>
          </h1>
        </div>
        <p className="text-muted-foreground">
          Manage all public bundles across the platform
        </p>
      </div>

      <div className="border border-border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            {["s1", "s2", "s3", "s4", "s5"].map((k) => (
              <Skeleton key={k} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <Table data-ocid="management.table">
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground hidden md:table-cell">
                  Owner
                </TableHead>
                <TableHead className="text-muted-foreground hidden sm:table-cell">
                  Videos
                </TableHead>
                <TableHead className="text-muted-foreground hidden sm:table-cell">
                  Status
                </TableHead>
                <TableHead className="text-muted-foreground text-right">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!bundles || bundles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-12 text-muted-foreground"
                  >
                    No bundles found
                  </TableCell>
                </TableRow>
              ) : (
                bundles.map((bundle, i) => (
                  <TableRow
                    key={bundle.id}
                    data-ocid={`management.bundle.row.${i + 1}`}
                    className="border-border"
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm line-clamp-1">
                          {bundle.title}
                        </p>
                        {bundle.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            {bundle.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <code className="text-xs text-muted-foreground font-mono bg-muted/40 px-1.5 py-0.5 rounded">
                        {bundle.owner.toString().slice(0, 12)}…
                      </code>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary" className="text-xs">
                        {bundle.videos.length}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        variant="outline"
                        className="text-xs gap-1 border-border"
                      >
                        {bundle.isPublic ? (
                          <>
                            <Globe className="w-2.5 h-2.5" /> Public
                          </>
                        ) : (
                          <>
                            <Lock className="w-2.5 h-2.5" /> Private
                          </>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          data-ocid={`management.bundle.edit_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setEditBundle(bundle)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          data-ocid={`management.bundle.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeletingId(bundle.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      <CreateBundleModal
        open={!!editBundle}
        onOpenChange={(v) => !v && setEditBundle(null)}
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
