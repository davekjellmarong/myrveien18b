"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

interface Photo {
  id: number;
  url: string;
  caption?: string | null;
}

interface PhotoUploadProps {
  taskId?: number;
  roomId?: number;
  photos: Photo[];
  onPhotosChange: (photos: Photo[]) => void;
}

export default function PhotoUpload({
  taskId,
  roomId,
  photos,
  onPhotosChange,
}: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newPhotos: Photo[] = [];

    for (const file of Array.from(files)) {
      try {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) throw new Error("Upload feilet");
        const { url } = await uploadRes.json();

        const photoRes = await fetch("/api/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, taskId, roomId }),
        });

        if (!photoRes.ok) throw new Error("Lagring feilet");
        const photo = await photoRes.json();
        newPhotos.push(photo);
      } catch {
        toast.error(`Kunne ikke laste opp ${file.name}`);
      }
    }

    onPhotosChange([...photos, ...newPhotos]);
    if (newPhotos.length > 0) toast.success(`${newPhotos.length} bilde(r) lastet opp`);
    setUploading(false);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const deletePhoto = async (photo: Photo) => {
    if (!confirm("Slett bilde?")) return;

    try {
      const res = await fetch(`/api/photos?id=${photo.id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Sletting feilet");

      onPhotosChange(photos.filter((p) => p.id !== photo.id));
      toast.success("Bilde slettet");
    } catch {
      toast.error("Kunne ikke slette bilde");
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleUpload}
        className="hidden"
      />

      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="w-full"
      >
        {uploading ? (
          <Loader2 size={16} className="animate-spin mr-2" />
        ) : (
          <Upload size={16} className="mr-2" />
        )}
        {uploading ? "Laster opp..." : "Last opp bilder"}
      </Button>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group aspect-square">
              <Image
                src={photo.url}
                alt={photo.caption ?? "Bilde"}
                fill
                className="object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => deletePhoto(photo)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
