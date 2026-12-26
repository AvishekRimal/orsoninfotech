"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DynamicIcon, AVAILABLE_ICON_NAMES } from "@/components/shared/DynamicIcon";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import {
  AdminRowActions,
  AdminSubmitActions,
} from "@/components/admin/AdminActionButtons";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { heroStatSchema, validateWithSchema } from "@/lib/validation";
import type { HeroStat } from "@/lib/types";

export function StatsManager({
  stats,
  heroImageId,
  heroImageUrl,
  heroDarkImageId,
  heroDarkImageUrl,
  onRefresh,
}: {
  stats: HeroStat[];
  heroImageId: number | null;
  heroImageUrl: string | null;
  heroDarkImageId: number | null;
  heroDarkImageUrl: string | null;
  onRefresh: () => Promise<void> | void;
}) {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Record<number, boolean>>({});
  const [savingHeroImage, setSavingHeroImage] = useState<
    "image_id" | "dark_image_id" | null
  >(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    label: "",
    value: "",
    suffix: "",
    icon_name: "",
    display_order: "",
    is_active: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      label: "",
      value: "",
      suffix: "",
      icon_name: "",
      display_order: "",
      is_active: true,
    });
  };

  const handleEdit = (stat: HeroStat) => {
    setEditingId(stat.id);
    setErrors({});
    setForm({
      label: stat.label,
      value: String(stat.value),
      suffix: stat.suffix,
      icon_name: stat.icon_name,
      display_order: String(stat.display_order ?? ""),
      is_active: Boolean(stat.is_active),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(heroStatSchema, form);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        value: Number(form.value),
        suffix: form.suffix || "+",
        icon_name: form.icon_name || "Rocket",
        display_order:
          form.display_order !== ""
            ? Number(form.display_order)
            : editingId
              ? 0
              : stats.length + 1,
      };
      if (editingId) {
        await apiFetch(`/api/stats/${editingId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Hero stat updated" });
      } else {
        await apiFetch("/api/stats", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Hero stat created" });
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save stat",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/stats/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingId === id) {
        resetForm();
      }
      toast({ title: "Stat deleted" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete",
        variant: "destructive",
      });
    } finally {
      setDeletingIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleHeroImageChange = async (
    field: "image_id" | "dark_image_id",
    newImageId: number | null
  ) => {
    const name = field === "image_id" ? "Light banner" : "Dark banner";
    setSavingHeroImage(field);
    try {
      await apiFetch("/api/settings/hero", {
        method: "PUT",
        credentials: "include",
        body: JSON.stringify({ [field]: newImageId }),
      });
      toast({ title: `${name} ${newImageId ? "updated" : "removed"}` });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update hero image",
        variant: "destructive",
      });
    } finally {
      setSavingHeroImage(null);
    }
  };

  const bannerSlots = [
    {
      field: "image_id" as const,
      label: "Upload Light Banner",
      imageId: heroImageId,
      preview: heroImageUrl,
      empty: "Default light artwork",
      previewClass: "bg-muted",
    },
    {
      field: "dark_image_id" as const,
      label: "Upload Dark Banner (optional)",
      imageId: heroDarkImageId,
      preview: heroDarkImageUrl,
      empty: heroImageUrl
        ? "Uses the light banner, dimmed"
        : "Default dark artwork",
      previewClass: "bg-slate-950",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Home Hero Background Image
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Best at 3:2 with an empty left side. Use a light image for the light
            theme and a dark one for the dark theme.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {bannerSlots.map((slot) => (
            <div
              key={slot.field}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
            >
              <div className="md:col-span-4">
                <div
                  className={`relative h-28 rounded-xl overflow-hidden border border-border flex items-center justify-center ${slot.previewClass}`}
                >
                  {slot.preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={slot.preview}
                      alt={slot.label.replace("Upload ", "")}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-center px-3">
                      <ImageIcon className="w-5 h-5 text-muted-foreground" />
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {slot.empty}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="md:col-span-8">
                <DbImageUpload
                  label={slot.label}
                  imageId={slot.imageId}
                  busy={savingHeroImage === slot.field}
                  onChange={(id) => handleHeroImageChange(slot.field, id)}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-5 border border-border self-start">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            {editingId ? "Edit Hero Stat" : "Add Hero Stat"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Label</label>
              <Input
                placeholder="e.g., Projects Delivered"
                value={form.label}
                onChange={(e) => {
                  setForm({ ...form, label: e.target.value });
                  if (errors.label) setErrors((prev) => ({ ...prev, label: "" }));
                }}
              />
              <FieldError message={errors.label} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Numeric Value
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 150"
                  value={form.value}
                  onChange={(e) => {
                    setForm({ ...form, value: e.target.value });
                    if (errors.value) setErrors((prev) => ({ ...prev, value: "" }));
                  }}
                />
                <FieldError message={errors.value} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Suffix
                </label>
                <Input
                  placeholder="+ or %"
                  value={form.suffix}
                  onChange={(e) => setForm({ ...form, suffix: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Icon</label>
                <select
                  value={form.icon_name}
                  onChange={(e) => {
                    setForm({ ...form, icon_name: e.target.value });
                    if (errors.icon_name) {
                      setErrors((prev) => ({ ...prev, icon_name: "" }));
                    }
                  }}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="" disabled>
                    Select icon
                  </option>
                  {AVAILABLE_ICON_NAMES.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.icon_name} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Order
                </label>
                <Input
                  type="number"
                  placeholder="1"
                  value={form.display_order}
                  onChange={(e) => {
                    setForm({ ...form, display_order: e.target.value });
                    if (errors.display_order) {
                      setErrors((prev) => ({ ...prev, display_order: "" }));
                    }
                  }}
                />
                <FieldError message={errors.display_order} />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
                className="rounded"
              />
              Visible on Home Hero
            </label>

            <AdminSubmitActions
              isEditing={Boolean(editingId)}
              submitting={submitting}
              createLabel="Create Stat"
              creatingLabel="Creating..."
              updateLabel="Update Stat"
              updatingLabel="Updating..."
              onCancel={resetForm}
            />
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-7 space-y-3 max-h-[460px] overflow-y-auto pr-1">
        {stats.map((stat) => (
          <Card key={stat.id} className="border border-border">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-secondary/12 flex items-center justify-center shrink-0">
                  <DynamicIcon name={stat.icon_name} className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-extrabold text-foreground">
                      {stat.value}
                      {stat.suffix}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {stat.label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Order: {stat.display_order} • {stat.is_active ? "Active" : "Hidden"}
                  </p>
                </div>
              </div>

              <AdminRowActions
                onEdit={() => handleEdit(stat)}
                onDelete={() => handleDelete(stat.id)}
                deleting={Boolean(deletingIds[stat.id])}
                disabled={submitting && editingId === stat.id}
                editLabel={`Edit ${stat.label}`}
                deleteLabel={`Delete ${stat.label}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
      </div>
    </div>
  );
}
