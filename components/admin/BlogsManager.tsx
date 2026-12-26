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
import { blogSchema, validateWithSchema } from "@/lib/validation";
import type { BlogPostItem } from "@/lib/types";

export function BlogsManager({
  posts,
  onRefresh,
}: {
  posts: BlogPostItem[];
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
    excerpt: "",
    published_date: "",
    read_time: "",
    author_name: "",
    author_role: "",
    image_id: null as number | null,
    author_avatar_id: null as number | null,
    tags: "",
    intro: "",
    section_heading: "",
    section_body: "",
    conclusion: "",
    is_featured: false,
    is_published: true,
  });

  const resetForm = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      title: "",
      slug: "",
      category: "",
      excerpt: "",
      published_date: "",
      read_time: "",
      author_name: "",
      author_role: "",
      image_id: null,
      author_avatar_id: null,
      tags: "",
      intro: "",
      section_heading: "",
      section_body: "",
      conclusion: "",
      is_featured: false,
      is_published: true,
    });
  };

  const handleEdit = (post: BlogPostItem) => {
    setEditingId(post.id);
    setErrors({});
    const firstSec = post.content?.sections?.[0];
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      excerpt: post.excerpt,
      published_date: post.published_date || post.date,
      read_time: post.read_time || post.readTime,
      author_name: post.author_name || post.author.name,
      author_role: post.author_role || post.author.role,
      image_id: post.image_id,
      author_avatar_id: post.author_avatar_id,
      tags: post.tags.join(", "),
      intro: post.content?.intro || "",
      section_heading: firstSec?.heading || "",
      section_body: firstSec?.body || "",
      conclusion: post.content?.conclusion || "",
      is_featured: Boolean(post.is_featured),
      is_published: Boolean(post.is_published),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(blogSchema, form);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const existingPost = posts.find((p) => p.id === editingId);
      const existingSections = existingPost?.content?.sections || [];
      const updatedSections = form.section_heading || form.section_body
        ? [
            {
              ...(existingSections[0] || {}),
              heading: form.section_heading || "Overview",
              body: form.section_body || form.excerpt,
            },
            ...existingSections.slice(1),
          ]
        : existingSections;

      const payload = {
        title: form.title,
        slug: form.slug,
        category: form.category.trim(),
        excerpt: form.excerpt,
        published_date:
          form.published_date.trim() ||
          new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
        read_time: form.read_time.trim() || "5 min read",
        author_name: form.author_name.trim(),
        author_role: form.author_role.trim(),
        image_id: form.image_id,
        author_avatar_id: form.author_avatar_id,
        is_featured: form.is_featured,
        is_published: form.is_published,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        content: {
          intro: form.intro || form.excerpt,
          sections: updatedSections,
          conclusion: form.conclusion || form.excerpt,
        },
      };

      if (editingId) {
        await apiFetch(`/api/blogs/${editingId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Blog post updated" });
      } else {
        await apiFetch("/api/blogs", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast({ title: "Blog post published" });
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to save blog post",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/blogs/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingId === id) {
        resetForm();
      }
      toast({ title: "Blog post deleted" });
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
            {editingId ? "Edit Blog Article" : "Publish New Blog Article"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Title</label>
              <Input
                placeholder="Article title"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
                }}
              />
              <FieldError message={errors.title} />
            </div>

            <SlugField
              base="/blog/"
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
                list="blog-categories"
                placeholder="e.g., Cloud Solutions"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <datalist id="blog-categories">
                {[...new Set(posts.map((item) => item.category).filter(Boolean))].map(
                  (category) => (
                    <option key={category} value={category} />
                  )
                )}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Read Time
              </label>
              <Input
                placeholder="e.g., 5 min read"
                value={form.read_time}
                onChange={(e) =>
                  setForm({ ...form, read_time: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Excerpt
              </label>
              <Textarea
                rows={2}
                placeholder="Short summary of the article..."
                value={form.excerpt}
                onChange={(e) => {
                  setForm({ ...form, excerpt: e.target.value });
                  if (errors.excerpt) {
                    setErrors((prev) => ({ ...prev, excerpt: "" }));
                  }
                }}
              />
              <FieldError message={errors.excerpt} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Author Name
                </label>
                <Input
                  placeholder="Author full name"
                  value={form.author_name}
                  onChange={(e) => {
                    setForm({ ...form, author_name: e.target.value });
                    if (errors.author_name) {
                      setErrors((prev) => ({ ...prev, author_name: "" }));
                    }
                  }}
                />
                <FieldError message={errors.author_name} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Author Role
                </label>
                <Input
                  placeholder="e.g., Software Architect"
                  value={form.author_role}
                  onChange={(e) => {
                    setForm({ ...form, author_role: e.target.value });
                    if (errors.author_role) {
                      setErrors((prev) => ({ ...prev, author_role: "" }));
                    }
                  }}
                />
                <FieldError message={errors.author_role} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Tags (comma separated)
              </label>
              <Input
                placeholder="Next.js, Express, MariaDB, AI"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Article Intro
              </label>
              <Textarea
                rows={2}
                value={form.intro}
                onChange={(e) => setForm({ ...form, intro: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Main Section Heading
              </label>
              <Input
                value={form.section_heading}
                onChange={(e) =>
                  setForm({ ...form, section_heading: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Main Section Body
              </label>
              <Textarea
                rows={3}
                value={form.section_body}
                onChange={(e) =>
                  setForm({ ...form, section_body: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Key Takeaway / Conclusion
              </label>
              <Textarea
                rows={2}
                value={form.conclusion}
                onChange={(e) =>
                  setForm({ ...form, conclusion: e.target.value })
                }
              />
            </div>

            <DbImageUpload
              label="Article Cover Image"
              imageId={form.image_id}
              onChange={(image_id) => setForm({ ...form, image_id })}
            />

            <DbImageUpload
              label="Author Avatar"
              imageId={form.author_avatar_id}
              onChange={(author_avatar_id) =>
                setForm({ ...form, author_avatar_id })
              }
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
                Featured Article
              </label>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                />
                Published
              </label>
            </div>

            <AdminSubmitActions
              isEditing={Boolean(editingId)}
              submitting={submitting}
              createLabel="Publish Post"
              creatingLabel="Publishing..."
              updateLabel="Update Post"
              updatingLabel="Updating..."
              onCancel={resetForm}
            />
          </form>
        </CardContent>
      </Card>

      <div className="lg:col-span-7 space-y-3 max-h-[760px] overflow-y-auto pr-1">
        {posts.map((post) => (
          <Card key={post.id} className="border border-border">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-16 h-12 rounded-lg object-cover border border-border shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-foreground truncate">
                      {post.title}
                    </h4>
                    {post.is_featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/15 text-secondary shrink-0">
                        <Star className="w-2.5 h-2.5" /> Featured
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {post.date} • {post.author.name}
                  </p>
                </div>
              </div>
              <AdminRowActions
                onEdit={() => handleEdit(post)}
                onDelete={() => handleDelete(post.id)}
                deleting={Boolean(deletingIds[post.id])}
                disabled={submitting && editingId === post.id}
                editLabel={`Edit ${post.title}`}
                deleteLabel={`Delete ${post.title}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
