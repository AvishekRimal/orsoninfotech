"use client";

import { useState } from "react";
import { Trash2, Mail, GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/ui/field-error";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import {
  AdminRowActions,
  AdminSubmitActions,
} from "@/components/admin/AdminActionButtons";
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
  onRefresh: () => Promise<void> | void;
}) {
  const { toast } = useToast();
  const [editingMemberId, setEditingMemberId] = useState<number | null>(null);
  const [submittingMember, setSubmittingMember] = useState(false);
  const [deletingMemberIds, setDeletingMemberIds] = useState<Record<number, boolean>>({});
  const [updatingInquiryIds, setUpdatingInquiryIds] = useState<Record<number, boolean>>({});
  const [deletingInquiryIds, setDeletingInquiryIds] = useState<Record<number, boolean>>({});
  const [deletingAllInquiries, setDeletingAllInquiries] = useState(false);
  const [updatingMessageIds, setUpdatingMessageIds] = useState<Record<number, boolean>>({});
  const [deletingMessageIds, setDeletingMessageIds] = useState<Record<number, boolean>>({});
  const [deletingAllMessages, setDeletingAllMessages] = useState(false);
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
    setSubmittingMember(true);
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
      await onRefresh();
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
    } finally {
      setSubmittingMember(false);
    }
  };

  const handleDeleteMember = async (id: number) => {
    setDeletingMemberIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/team/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (editingMemberId === id) {
        resetMemberForm();
      }
      toast({ title: "Team member removed" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to remove member",
        variant: "destructive",
      });
    } finally {
      setDeletingMemberIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const updateInquiryStatus = async (id: number, status: string) => {
    setUpdatingInquiryIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/course-inquiries/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      toast({ title: "Inquiry status updated" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update inquiry",
        variant: "destructive",
      });
    } finally {
      setUpdatingInquiryIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    setDeletingInquiryIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/course-inquiries/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "Course inquiry deleted" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete inquiry",
        variant: "destructive",
      });
    } finally {
      setDeletingInquiryIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteAllInquiries = async () => {
    if (
      inquiries.length === 0 ||
      !window.confirm("Delete all training course inquiries?")
    ) {
      return;
    }
    setDeletingAllInquiries(true);
    try {
      await apiFetch("/api/course-inquiries", {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "All course inquiries deleted" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete all inquiries",
        variant: "destructive",
      });
    } finally {
      setDeletingAllInquiries(false);
    }
  };

  const updateMessageStatus = async (id: number, status: string) => {
    setUpdatingMessageIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/contact/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      toast({ title: "Message status updated" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to update message",
        variant: "destructive",
      });
    } finally {
      setUpdatingMessageIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteMessage = async (id: number) => {
    setDeletingMessageIds((prev) => ({ ...prev, [id]: true }));
    try {
      await apiFetch(`/api/contact/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "Contact message deleted" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete message",
        variant: "destructive",
      });
    } finally {
      setDeletingMessageIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteAllMessages = async () => {
    if (
      messages.length === 0 ||
      !window.confirm("Delete all contact messages?")
    ) {
      return;
    }
    setDeletingAllMessages(true);
    try {
      await apiFetch("/api/contact", {
        method: "DELETE",
        credentials: "include",
      });
      toast({ title: "All contact messages deleted" });
      await onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description:
          err instanceof Error ? err.message : "Failed to delete all messages",
        variant: "destructive",
      });
    } finally {
      setDeletingAllMessages(false);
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
              <AdminSubmitActions
                isEditing={Boolean(editingMemberId)}
                submitting={submittingMember}
                createLabel="Add Member"
                creatingLabel="Adding..."
                updateLabel="Update Member"
                updatingLabel="Updating..."
                onCancel={resetMemberForm}
              />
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
                    <AdminRowActions
                      onEdit={() => handleEditMember(member)}
                      onDelete={() => handleDeleteMember(member.id)}
                      deleting={Boolean(deletingMemberIds[member.id])}
                      disabled={submittingMember && editingMemberId === member.id}
                      editLabel={`Edit ${member.name}`}
                      deleteLabel={`Delete ${member.name}`}
                    />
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
                loading={deletingAllInquiries}
                onClick={handleDeleteAllInquiries}
              >
                {deletingAllInquiries ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {deletingAllInquiries ? "Deleting..." : "Delete All"}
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
                      {inq.request_type === "enrollment" && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-secondary/15 text-secondary">
                          Enrollment
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <select
                        value={inq.status}
                        disabled={
                          Boolean(updatingInquiryIds[inq.id]) ||
                          Boolean(deletingInquiryIds[inq.id]) ||
                          deletingAllInquiries
                        }
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value)
                        }
                        className="text-[11px] rounded border border-border bg-card px-2 py-0.5 disabled:opacity-50"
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
                        loading={Boolean(deletingInquiryIds[inq.id])}
                        disabled={deletingAllInquiries}
                        onClick={() => handleDeleteInquiry(inq.id)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                      >
                        {deletingInquiryIds[inq.id] ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {inq.email} • {inq.phone}
                  </p>
                  {inq.notes && (
                    <p className="text-xs text-foreground whitespace-pre-line">
                      {inq.notes}
                    </p>
                  )}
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
                loading={deletingAllMessages}
                onClick={handleDeleteAllMessages}
              >
                {deletingAllMessages ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {deletingAllMessages ? "Deleting..." : "Delete All"}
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
                        disabled={
                          Boolean(updatingMessageIds[msg.id]) ||
                          Boolean(deletingMessageIds[msg.id]) ||
                          deletingAllMessages
                        }
                        onChange={(e) =>
                          updateMessageStatus(msg.id, e.target.value)
                        }
                        className="text-[11px] rounded border border-border bg-card px-2 py-0.5 disabled:opacity-50"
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
                        loading={Boolean(deletingMessageIds[msg.id])}
                        disabled={deletingAllMessages}
                        onClick={() => handleDeleteMessage(msg.id)}
                        aria-label={`Delete message from ${msg.name}`}
                      >
                        {deletingMessageIds[msg.id] ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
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
