"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Save, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { courseSchema, validateWithSchema } from "@/lib/validation";
import type { CourseItem } from "@/lib/types";

export function CoursesManager({
  courses,
  onRefresh,
}: {
  courses: CourseItem[];
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    title: "",
    category: "",
    category_icon: "",
    description: "",
    image_id: null as number | null,
    is_featured: false,
    recommended: false,
    duration: "",
    level: "" as "" | CourseItem["level"],
    link: "",
    enroll_link: "",
    highlights: "",
    display_order: "",
    is_active: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      title: "",
      category: "",
      category_icon: "",
      description: "",
      image_id: null,
      is_featured: false,
      recommended: false,
      duration: "",
      level: "",
      link: "",
      enroll_link: "",
      highlights: "",
      display_order: "",
      is_active: true,
    });
  };

  const handleEdit = (c: CourseItem) => {
    setEditingId(c.id);
    setErrors({});
    setForm({
      title: c.title,
      category: c.category,
      category_icon: c.category_icon || c.categoryIcon || "",
      description: c.description,
      image_id: c.image_id,
      is_featured: Boolean(c.is_featured),
      recommended: Boolean(c.recommended),
      duration: c.duration,
      level: c.level,
      link: c.link || "",
      enroll_link: c.enroll_link || c.enrollLink || "",
      highlights: c.highlights.join(", "),
      display_order: String(c.display_order ?? ""),
      is_active: Boolean(c.is_active),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(courseSchema, form);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    try {
      const payload = {
        ...form,
        category_icon: form.category_icon.trim() || "💻",
        level: form.level || "All Levels",
        link: form.link.trim(),
        enroll_link: form.enroll_link.trim(),
        display_order:
          form.display_order !== ""
            ? Number(form.display_order)
            : editingId
              ? 0
              : courses.length + 1,
        highlights: form.highlights
          .split(",")
          .map((h) => h.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await apiFetch(`/api/courses/${editingId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Course updated" });
      } else {
        await apiFetch("/api/courses", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Course created" });
      }
      resetForm();
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to save course",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/courses/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "Course deleted" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to delete",
        variant: "destructive",
      });
    }
  };

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return courses.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query)
    );
  }, [courses, search]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-5 border border-border self-start">
        <CardHeader>
          <CardTitle className="text-lg font-bold">
            {editingId ? "Edit Training Course" : "Add Training Course"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Course Title
              </label>
              <Input
                placeholder="e.g., Full Stack MERN Development"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                }}
              />
              <FieldError message={errors.title} />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Category
              </label>
              <Input
                placeholder="e.g., AI & ML"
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
                placeholder="Brief overview of the course..."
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
                <label className="block text-xs font-semibold mb-1">
                  Duration
                </label>
                <Input
                  placeholder="e.g., 2 Months"
                  value={form.duration}
                  onChange={(e) => {
                    setForm({ ...form, duration: e.target.value });
                    if (errors.duration) {
                      setErrors((prev) => ({ ...prev, duration: "" }));
                    }
                  }}
                />
                <FieldError message={errors.duration} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Level
                </label>
                <select
                  value={form.level}
                  onChange={(e) => {
                    setForm({
                      ...form,
                      level: e.target.value as "" | CourseItem["level"],
                    });
                    if (errors.level) {
                      setErrors((prev) => ({ ...prev, level: "" }));
                    }
                  }}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="" disabled>
                    Select level
                  </option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
                <FieldError message={errors.level} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Course Details Link
              </label>
              <Input
                placeholder="https://example.com/course-details"
                value={form.link}
                onChange={(e) => {
                  setForm({ ...form, link: e.target.value });
                  if (errors.link) setErrors((prev) => ({ ...prev, link: "" }));
                }}
              />
              <FieldError message={errors.link} />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Enroll Link (optional)
              </label>
              <Input
                placeholder="https://example.com/enroll"
                value={form.enroll_link}
                onChange={(e) =>
                  setForm({ ...form, enroll_link: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Highlights (comma separated)
              </label>
              <Input
                placeholder="Live Projects, Certification, Mentorship"
                value={form.highlights}
                onChange={(e) =>
                  setForm({ ...form, highlights: e.target.value })
                }
              />
            </div>

            <DbImageUpload
              label="Course Cover Image"
              imageId={form.image_id}
              onChange={(image_id) => setForm({ ...form, image_id })}
            />

            <div className="flex flex-wrap gap-4 pt-1">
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
                  checked={form.recommended}
                  onChange={(e) =>
                    setForm({ ...form, recommended: e.target.checked })
                  }
                />
                Recommended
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

            <div className="flex gap-2 pt-2">
              <Button type="submit" variant="gradient" size="sm" className="flex-1">
                {editingId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {editingId ? "Update Course" : "Create Course"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-7 space-y-3">
        <Input
          placeholder="Filter courses by title or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
          {filtered.map((course) => (
            <Card key={course.id} className="border border-border">
              <CardContent className="p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-14 h-11 rounded-lg object-cover border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-foreground truncate">
                        {course.title}
                      </h4>
                      {course.is_featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/15 text-secondary shrink-0">
                          <Star className="w-2.5 h-2.5" /> Featured
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {course.category} • {course.duration} • {course.level}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleEdit(course)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDelete(course.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
