import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useCreateBundle, useUpdateBundle } from "../hooks/useQueries";
import type { Public } from "../hooks/useQueries";

interface CreateBundleModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editBundle?: Public | null;
  onSuccess?: (bundle: Public) => void;
}

export function CreateBundleModal({
  open,
  onOpenChange,
  editBundle,
  onSuccess,
}: CreateBundleModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const createBundle = useCreateBundle();
  const updateBundle = useUpdateBundle();
  const isPending = createBundle.isPending || updateBundle.isPending;
  const isEdit = !!editBundle;

  useEffect(() => {
    if (open) {
      setTitle(editBundle?.title ?? "");
      setDescription(editBundle?.description ?? "");
      setTags(editBundle?.tags.join(", ") ?? "");
      setIsPublic(editBundle?.isPublic ?? true);
    }
  }, [open, editBundle]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    const parsedTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      let result: Public;
      if (isEdit && editBundle) {
        result = await updateBundle.mutateAsync({
          id: editBundle.id,
          title: title.trim(),
          description: description.trim(),
          isPublic,
          tags: parsedTags,
        });
        toast.success("Bundle updated");
      } else {
        result = await createBundle.mutateAsync({
          id: crypto.randomUUID(),
          title: title.trim(),
          description: description.trim(),
          isPublic,
          tags: parsedTags,
        });
        toast.success("Bundle created");
      }
      onSuccess?.(result);
      onOpenChange(false);
    } catch (err) {
      toast.error(
        isEdit ? "Failed to update bundle" : "Failed to create bundle",
      );
      console.error(err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-ocid="create_bundle.dialog"
        className="bg-card border-border sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {isEdit ? "Edit Bundle" : "Create Bundle"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="bundle-title"
              className="text-sm text-muted-foreground"
            >
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="bundle-title"
              data-ocid="create_bundle.title_input"
              placeholder="My Awesome Collection"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background border-border focus-visible:ring-primary"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="bundle-desc"
              className="text-sm text-muted-foreground"
            >
              Description
            </Label>
            <Textarea
              id="bundle-desc"
              data-ocid="create_bundle.description_input"
              placeholder="A curated collection of videos..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="bg-background border-border focus-visible:ring-primary resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="bundle-tags"
              className="text-sm text-muted-foreground"
            >
              Tags{" "}
              <span className="text-muted-foreground/60 text-xs">
                (comma-separated)
              </span>
            </Label>
            <Input
              id="bundle-tags"
              data-ocid="create_bundle.tags_input"
              placeholder="music, tutorial, highlights"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="bg-background border-border focus-visible:ring-primary"
            />
          </div>

          <div className="flex items-center gap-3 py-1">
            <Switch
              id="bundle-public"
              data-ocid="create_bundle.public_switch"
              checked={isPublic}
              onCheckedChange={setIsPublic}
            />
            <Label htmlFor="bundle-public" className="text-sm cursor-pointer">
              Make bundle public
            </Label>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            data-ocid="create_bundle.cancel_button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-border"
          >
            Cancel
          </Button>
          <Button
            data-ocid="create_bundle.submit_button"
            onClick={handleSubmit}
            disabled={isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEdit ? "Save Changes" : "Create Bundle"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
