"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import {
  AdminRowActions,
  AdminSubmitActions,
} from "@/components/admin/AdminActionButtons";
import { SlugField } from "@/components/admin/SlugField";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { projectSchema, validateWithSchema } from "@/lib/validation";
import type { ProjectItem } from "@/lib/types";

export function ProjectsManager({
  projects,
  onRefresh,
}: {
  projects: ProjectItem[];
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
    category: "",
    description: "",
    technologies: "",
    image_id: null as number | null,
    project_url: "",
    is_featured: false,
    display_order: "",
    is_active: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      title: "",
      slug: "",
      category: "",
      description: "",
      technologies: "",
      image_id: null,
      project_url: "",
      is_featured: false,
      display_order: "",
      is_active: true,
    });
  };

  const handleEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setErrors({});
    setForm({
      title: p.title,
      slug: p.slug,
      category: p.category,
      description: p.description,
      technologies: p.technologies.join(", "),
      image_id: p.image_id,
      project_url: p.project_url || "",
      is_featured: Boolean(p.is_featured),
      display_order: String(p.display_order ?? ""),
      is_active: Boolean(p.is_active),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(projectSchema, form);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        display_order:
          form.display_order !== ""
            ? Number(form.display_order)
            : editingId
              ? 0
              : projects.length + 1,
        technologies: form.technologies
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await apiFetch(`/api/projects/${editingId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Project updated" });
      } else {
        await apiFetch("/api/projects", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Project created" });
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to save project",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/projects/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingId === id) {
        resetForm();
      }
      toast({ title: "Project deleted" });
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
            {editingId ? "Edit Project" : "Add Project"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Project Title
              </label>
              <Input
                placeholder="e.g., FinanceFlow Dashboard"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                }}
              />
              <FieldError message={errors.title} />
            </div>

            <SlugField
              base="/projects/"
              title={form.title}
              value={form.slug}
              saved={Boolean(editingId)}
              onChange={(slug) => setForm({ ...form, slug })}
            />

            <div>
              <label className="block text-xs font-semibold mb-1">
                Category
              </label>
              <Input
                placeholder="e.g., Web Application"
                value={form.category}
                onChange={(e) => {
                  setForm({ ...form, category: e.target.value });
                  if (errors.category) {
                    setErrors((prev) => ({ ...prev, category: "" }));
                  }
                }}
              />
              <FieldError message={errors.category} />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Description
              </label>
              <Textarea
                rows={3}
                placeholder="Describe the project..."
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

            <div>
              <label className="block text-xs font-semibold mb-1">
                Technologies (comma separated)
              </label>
              <Input
                placeholder="Next.js, Express, TypeScript, MariaDB"
                value={form.technologies}
                onChange={(e) =>
                  setForm({ ...form, technologies: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Project URL (optional)
              </label>
              <Input
                placeholder="https://example.com"
                value={form.project_url}
                onChange={(e) =>
                  setForm({ ...form, project_url: e.target.value })
                }
              />
            </div>

            <DbImageUpload
              label="Project Cover Image"
              imageId={form.image_id}
              onChange={(image_id) => setForm({ ...form, image_id })}
            />

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm({ ...form, is_featured: e.target.checked })
                  }
                />
                Featured on Home
              </label>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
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
              createLabel="Create Project"
              creatingLabel="Creating..."
              updateLabel="Update Project"
              updatingLabel="Updating..."
              onCancel={resetForm}
            />
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-7 space-y-3 max-h-[600px] overflow-y-auto pr-1">
        {projects.map((project) => (
          <Card key={project.id} className="border border-border">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-16 h-12 rounded-lg object-cover border border-border shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground truncate">
                      {project.title}
                    </h4>
                    {project.is_featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/15 text-secondary shrink-0">
                        <Star className="w-2.5 h-2.5" /> Featured
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {project.category} • {project.technologies.join(", ")}
                  </p>
                </div>
              </div>

              <AdminRowActions
                onEdit={() => handleEdit(project)}
                onDelete={() => handleDelete(project.id)}
                deleting={Boolean(deletingIds[project.id])}
                disabled={submitting && editingId === project.id}
                editLabel={`Edit ${project.title}`}
                deleteLabel={`Delete ${project.title}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
