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
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Link2, Loader2, Upload, Youtube } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { getYouTubeVideoId, useAddVideo } from "../hooks/useQueries";

interface AddVideoModalProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  bundleId: string;
  currentVideoCount: number;
}

export function AddVideoModal({
  open,
  onOpenChange,
  bundleId,
  currentVideoCount,
}: AddVideoModalProps) {
  const [tab, setTab] = useState("url");

  // URL tab state
  const [url, setUrl] = useState("");
  const [urlTitle, setUrlTitle] = useState("");
  const [urlDescription, setUrlDescription] = useState("");

  // Upload tab state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const addVideo = useAddVideo();

  const ytId = url ? getYouTubeVideoId(url) : null;
  const ytThumbnail = ytId
    ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`
    : null;

  const resetForm = () => {
    setUrl("");
    setUrlTitle("");
    setUrlDescription("");
    setUploadTitle("");
    setUploadDescription("");
    setUploadFile(null);
    setUploadProgress(0);
    setTab("url");
  };

  const handleSubmit = async () => {
    const videoId = crypto.randomUUID();
    const orderIndex = BigInt(currentVideoCount);

    try {
      if (tab === "url") {
        if (!url.trim()) {
          toast.error("URL is required");
          return;
        }
        if (!urlTitle.trim()) {
          toast.error("Title is required");
          return;
        }
        let thumbnail: ExternalBlob | null = null;
        if (ytThumbnail) {
          thumbnail = ExternalBlob.fromURL(ytThumbnail);
        }
        await addVideo.mutateAsync({
          bundleId,
          videoId,
          title: urlTitle.trim(),
          description: urlDescription.trim(),
          url: url.trim(),
          blob: null,
          thumbnail,
          orderIndex,
        });
      } else {
        if (!uploadFile) {
          toast.error("Please select a file");
          return;
        }
        if (!uploadTitle.trim()) {
          toast.error("Title is required");
          return;
        }
        const buffer = await uploadFile.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const externalBlob = ExternalBlob.fromBytes(bytes).withUploadProgress(
          (pct) => setUploadProgress(pct),
        );
        await addVideo.mutateAsync({
          bundleId,
          videoId,
          title: uploadTitle.trim(),
          description: uploadDescription.trim(),
          url: null,
          blob: externalBlob,
          thumbnail: null,
          orderIndex,
        });
      }
      toast.success("Video added");
      resetForm();
      onOpenChange(false);
    } catch (err) {
      toast.error("Failed to add video");
      console.error(err);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetForm();
        onOpenChange(v);
      }}
    >
      <DialogContent
        data-ocid="add_video.dialog"
        className="bg-card border-border sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Add Video</DialogTitle>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full bg-background">
            <TabsTrigger
              value="url"
              data-ocid="add_video.url_tab"
              className="flex-1 gap-2"
            >
              <Link2 className="w-4 h-4" /> Add by URL
            </TabsTrigger>
            <TabsTrigger
              value="upload"
              data-ocid="add_video.upload_tab"
              className="flex-1 gap-2"
            >
              <Upload className="w-4 h-4" /> Upload File
            </TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Video URL <span className="text-destructive">*</span>
              </Label>
              <Input
                data-ocid="add_video.url_input"
                placeholder="https://youtube.com/watch?v=... or direct video URL"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="bg-background border-border focus-visible:ring-primary"
              />
            </div>

            {ytThumbnail && (
              <div className="relative rounded-md overflow-hidden border border-border">
                <img
                  src={ytThumbnail}
                  alt="YouTube thumbnail preview"
                  className="w-full aspect-video object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-red-600 rounded-full p-3">
                    <Youtube className="w-5 h-5 text-white" />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                data-ocid="add_video.title_input"
                placeholder="Video title"
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
                className="bg-background border-border focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Description
              </Label>
              <Textarea
                placeholder="Optional description..."
                value={urlDescription}
                onChange={(e) => setUrlDescription(e.target.value)}
                rows={2}
                className="bg-background border-border focus-visible:ring-primary resize-none"
              />
            </div>
          </TabsContent>

          <TabsContent value="upload" className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                data-ocid="add_video.title_input"
                placeholder="Video title"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                className="bg-background border-border focus-visible:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Description
              </Label>
              <Textarea
                placeholder="Optional description..."
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                rows={2}
                className="bg-background border-border focus-visible:ring-primary resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm text-muted-foreground">
                Video File <span className="text-destructive">*</span>
              </Label>
              <label
                data-ocid="add_video.dropzone"
                className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-border rounded-lg cursor-pointer bg-background hover:bg-accent/40 transition-colors"
              >
                <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">
                  {uploadFile
                    ? uploadFile.name
                    : "Click to select a video file"}
                </span>
                <span className="text-xs text-muted-foreground/60 mt-0.5">
                  MP4, WebM, OGG supported
                </span>
                <input
                  data-ocid="add_video.upload_button"
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            {addVideo.isPending && uploadProgress > 0 && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-1.5" />
              </div>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter className="gap-2 pt-2">
          <Button
            data-ocid="add_video.cancel_button"
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
            className="border-border"
          >
            Cancel
          </Button>
          <Button
            data-ocid="add_video.submit_button"
            onClick={handleSubmit}
            disabled={addVideo.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {addVideo.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Add Video
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
