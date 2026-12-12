"use client";

import { useRef, useState } from "react";
import { Upload, ImageIcon, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface DbImageUploadProps {
  label?: string;
  imageId: number | null;
  onChange: (newImageId: number | null) => void;
  busy?: boolean;
}

export function DbImageUpload({
  label = "Image",
  imageId,
  onChange,
  busy = false,
}: DbImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("alt_text", file.name);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      onChange(data.id);
      toast({
        title: "Image Uploaded",
        description: `${file.name} uploaded successfully (ID #${data.id}).`,
      });
    } catch (err) {
      toast({
        title: "Upload Error",
        description:
          err instanceof Error ? err.message : "Could not upload image.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-foreground">
        {label}
      </label>

      <div className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/30">
        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted border border-border flex items-center justify-center shrink-0">
          {imageId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/media/${imageId}`}
              alt="Uploaded preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-muted-foreground" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-foreground truncate">
            {imageId ? `Media #${imageId}` : "No image uploaded yet"}
          </p>
          <p className="text-[11px] text-muted-foreground">
            PNG, JPG, WebP, GIF, or SVG (max 10MB)
          </p>
          <div className="flex items-center gap-2 mt-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="soft"
              size="sm"
              loading={uploading || busy}
              onClick={() => inputRef.current?.click()}
            >
              {uploading || busy ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {uploading ? "Uploading..." : "Saving..."}
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  Upload Image
                </>
              )}
            </Button>

            {imageId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={uploading || busy}
                onClick={() => onChange(null)}
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
