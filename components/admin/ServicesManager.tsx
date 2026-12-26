"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DynamicIcon, AVAILABLE_ICON_NAMES } from "@/components/shared/DynamicIcon";
import {
  AdminRowActions,
  AdminSubmitActions,
} from "@/components/admin/AdminActionButtons";
import { SlugField } from "@/components/admin/SlugField";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { serviceSchema, validateWithSchema } from "@/lib/validation";
import type { ServiceItem } from "@/lib/types";

export function ServicesManager({
  services,
  onRefresh,
}: {
  services: ServiceItem[];
  onRefresh: () => Promise<void> | void;
}) {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    icon_name: "",
    link: "",
    display_order: "",
    is_active: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      title: "",
      slug: "",
      description: "",
      icon_name: "",
      link: "",
      display_order: "",
      is_active: true,
    });
  };

  const handleEdit = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setErrors({});
    setForm({
      title: svc.title,
      slug: svc.slug,
      description: svc.description,
      icon_name: svc.icon_name,
      link: svc.link,
      display_order: String(svc.display_order ?? ""),
      is_active: Boolean(svc.is_active),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(serviceSchema, form);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        icon_name: form.icon_name || "Code",
        link: form.link.trim() || "/projects",
        display_order:
          form.display_order !== ""
            ? Number(form.display_order)
            : editingId
              ? 0
              : services.length + 1,
      };
      if (editingId) {
        await apiFetch(`/api/services/${editingId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Service updated" });
      } else {
        await apiFetch("/api/services", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Service created" });
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save service",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/services/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingId === id) {
        resetForm();
      }
      toast({ title: "Service deleted" });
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-5 border border-border self-start">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            {editingId ? "Edit Service" : "Add Service"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Title</label>
              <Input
                placeholder="e.g., Web Development"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                }}
              />
              <FieldError message={errors.title} />
            </div>

            <SlugField
              base="/services/"
              title={form.title}
              value={form.slug}
              saved={Boolean(editingId)}
              onChange={(slug) => setForm({ ...form, slug })}
            />

            <div>
              <label className="block text-xs font-semibold mb-1">
                Description
              </label>
              <Textarea
                rows={3}
                value={form.description}
                onChange={(e) => {
                  setForm({ ...form, description: e.target.value });
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: "" }));
                  }
                }}
              />
              <FieldError message={errors.description} />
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
                  Button link on its page
                </label>
                <Input
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="/projects"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 items-start">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Display Order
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
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer pt-5">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                />
                Active
              </label>
            </div>

            <AdminSubmitActions
              isEditing={Boolean(editingId)}
              submitting={submitting}
              createLabel="Create Service"
              creatingLabel="Creating..."
              updateLabel="Update Service"
              updatingLabel="Updating..."
              onCancel={resetForm}
            />
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-7 space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {services.map((svc) => (
          <Card key={svc.id} className="border border-border">
            <CardContent className="p-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <DynamicIcon name={svc.icon_name} className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-foreground">
                    {svc.title}
                  </h4>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                    {svc.description}
                  </p>
                  <p className="text-[11px] text-secondary mt-1">
                    /services/{svc.slug} • Order: {svc.display_order} •{" "}
                    {svc.is_active ? "Active" : "Hidden"}
                  </p>
                </div>
              </div>
              <AdminRowActions
                onEdit={() => handleEdit(svc)}
                onDelete={() => handleDelete(svc.id)}
                deleting={Boolean(deletingIds[svc.id])}
                disabled={submitting && editingId === svc.id}
                editLabel={`Edit ${svc.title}`}
                deleteLabel={`Delete ${svc.title}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
