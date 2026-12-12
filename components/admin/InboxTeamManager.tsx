"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Save, X, Mail, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { teamMemberSchema, validateWithSchema } from "@/lib/validation";
import type {
  ContactMessageItem,
  CourseInquiryItem,
  TeamMemberItem,
} from "@/lib/types";

export function InboxTeamManager({
  team,
  inquiries,
  messages,
  onRefresh,
}: {
  team: TeamMemberItem[];
  inquiries: CourseInquiryItem[];
  messages: ContactMessageItem[];
  onRefresh: () => void;
}) {
  const { toast } = useToast();
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [imageId, setImageId] = useState<number | null>(null);
  const [memberOrder, setMemberOrder] = useState(0);
  const [memberActive, setMemberActive] = useState(true);
  const [memberErrors, setMemberErrors] = useState<Record<string, string>>({});

  const resetMemberForm = () => {
    setEditingMemberId(null);
    setMemberErrors({});
    setName("");
    setRole("");
    setImageId(null);
    setMemberOrder(0);
    setMemberActive(true);
  };

  const handleEditMember = (member: TeamMemberItem) => {
    setEditingMemberId(member.id);
    setMemberErrors({});
    setName(member.name);
    setRole(member.role);
    setImageId(member.image_id);
    setMemberOrder(member.display_order ?? 0);
    setMemberActive(Boolean(member.is_active));
  };

  const handleSubmitMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(teamMemberSchema, {
      name,
      role,
    });
    if (fieldErrors) {
      setMemberErrors(fieldErrors);
      return;
    }
    setMemberErrors({});
    try {
      if (editingMemberId) {
        await apiFetch(`/api/team/${editingMemberId}`, {
          method: "PUT",
          credentials: "include",
          body: JSON.stringify({
            name,
            role,
            image_id: imageId,
            display_order: memberOrder,
            is_active: memberActive,
          }),
        });
        toast({ title: "Team member updated" });
      } else {
        await apiFetch("/api/team", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({
            name,
            role,
            image_id: imageId,
            display_order: team.length + 1,
          }),
        });
        toast({ title: "Team member added" });
      }
      resetMemberForm();
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error
            ? err.message
            : editingMemberId
              ? "Failed to update member"
              : "Failed to add member",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMember = async (id: number) => {
    try {
      await apiFetch(`/api/team/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingMemberId === id) {
        resetMemberForm();
      }
      toast({ title: "Team member removed" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to remove member",
        variant: "destructive",
      });
    }
  };

  const updateInquiryStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/api/course-inquiries/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      toast({ title: "Inquiry status updated" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update inquiry",
        variant: "destructive",
      });
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    try {
      await apiFetch(`/api/course-inquiries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "Course inquiry deleted" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete inquiry",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAllInquiries = async () => {
    if (
      inquiries.length === 0 ||
      !window.confirm("Delete all training course inquiries?")
    ) {
      return;
    }
    try {
      await apiFetch("/api/course-inquiries", {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "All course inquiries deleted" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete all inquiries",
        variant: "destructive",
      });
    }
  };

  const updateMessageStatus = async (id: number, status: string) => {
    try {
      await apiFetch(`/api/contact/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      toast({ title: "Message status updated" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update message",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMessage = async (id: number) => {
    try {
      await apiFetch(`/api/contact/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "Contact message deleted" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete message",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAllMessages = async () => {
    if (
      messages.length === 0 ||
      !window.confirm("Delete all contact messages?")
    ) {
      return;
    }
    try {
      await apiFetch("/api/contact", {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "All contact messages deleted" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete all messages",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Team Members */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4 border border-border self-start">
          <CardHeader>
            <CardTitle className="text-lg font-bold">
              {editingMemberId ? "Edit Team Member" : "Add Team Member"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form noValidate onSubmit={handleSubmitMember} className="space-y-3.5">
              <div>
                <Input
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (memberErrors.name) {
                      setMemberErrors((prev) => ({ ...prev, name: "" }));
                    }
                  }}
                />
                <FieldError message={memberErrors.name} />
              </div>
              <div>
                <Input
                  placeholder="Role / Title"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (memberErrors.role) {
                      setMemberErrors((prev) => ({ ...prev, role: "" }));
                    }
                  }}
                />
                <FieldError message={memberErrors.role} />
              </div>
              <DbImageUpload
                label="Member Photo"
                imageId={imageId}
                onChange={setImageId}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  variant="gradient"
                  size="sm"
                  className="flex-1"
                >
                  {editingMemberId ? (
                    <Save className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  {editingMemberId ? "Update Member" : "Add Member"}
                </Button>
                {editingMemberId && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={resetMemberForm}
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-8 max-h-[380px] overflow-y-auto pr-1">
          {team.length === 0 ? (
            <Card className="border border-border">
              <CardContent className="p-4 text-xs text-muted-foreground">
                No team members yet.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start content-start">
              {team.map((member) => (
                <Card key={member.id} className="border border-border">
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={member.image}
                        alt={member.name}
                        className="w-12 h-12 rounded-full object-cover border border-border shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          {member.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleEditMember(member)}
                        aria-label={`Edit ${member.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeleteMember(member.id)}
                        aria-label={`Delete ${member.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Course Inquiries & Contact Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border">
          <CardHeader className="flex-row items-center justify-between space-y-0 gap-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-secondary" />
              Training Course Inquiries ({inquiries.length})
            </CardTitle>
            {inquiries.length > 0 && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDeleteAllInquiries}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete All
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {inquiries.length === 0 ? (
              <p className="text-xs text-muted-foreground">No inquiries yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-3 rounded-xl border border-border bg-muted/30 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {inq.name} — {inq.course_title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value)
                        }
                        className="text-[11px] rounded border border-border bg-card px-2 py-0.5"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="enrolled">Enrolled</option>
                        <option value="closed">Closed</option>
                      </select>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {inq.email} • {inq.phone}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border border-border">
          <CardHeader className="flex-row items-center justify-between space-y-0 gap-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Mail className="w-4 h-4 text-secondary" />
              Contact Messages ({messages.length})
            </CardTitle>
            {messages.length > 0 && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDeleteAllMessages}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete All
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-3 max-h-96 overflow-y-auto">
            {messages.length === 0 ? (
              <p className="text-xs text-muted-foreground">No messages yet.</p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-3 rounded-xl border border-border bg-muted/30 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-foreground">
                      {msg.subject}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        value={msg.status}
                        onChange={(e) =>
                          updateMessageStatus(msg.id, e.target.value)
                        }
                        className="text-[11px] rounded border border-border bg-card px-2 py-0.5"
                      >
                        <option value="unread">Unread</option>
                        <option value="read">Read</option>
                        <option value="replied">Replied</option>
                      </select>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleDeleteMessage(msg.id)}
                        aria-label={`Delete message from ${msg.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {msg.name} ({msg.email})
                  </p>
                  <p className="text-xs text-foreground/90">{msg.message}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
