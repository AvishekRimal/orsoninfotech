"use client";

import { useState } from "react";
import { Plus, Trash2, Mail, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DbImageUpload } from "@/components/admin/DbImageUpload";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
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
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [imageId, setImageId] = useState<number | null>(null);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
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
      setName("");
      setRole("");
      setImageId(null);
      toast({ title: "Team member added" });
      onRefresh();
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to add member",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMember = async (id: number) => {
    await apiFetch(`/api/team/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    toast({ title: "Team member removed" });
    onRefresh();
  };

  const updateInquiryStatus = async (id: number, status: string) => {
    await apiFetch(`/api/course-inquiries/${id}`, {
      method: "PATCH",
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    toast({ title: "Inquiry status updated" });
    onRefresh();
  };

  const updateMessageStatus = async (id: number, status: string) => {
    await apiFetch(`/api/contact/${id}`, {
      method: "PATCH",
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    toast({ title: "Message status updated" });
    onRefresh();
  };

  return (
    <div className="space-y-8">
      {/* Team Members */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 border border-border">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Add Team Member</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddMember} className="space-y-3.5">
              <Input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                required
                placeholder="Role / Title"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
              <DbImageUpload
                label="Member Photo (MariaDB Upload)"
                imageId={imageId}
                onChange={setImageId}
              />
              <Button type="submit" variant="gradient" size="sm" className="w-full">
                <Plus className="w-3.5 h-3.5" />
                Add Member
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {team.map((member) => (
            <Card key={member.id} className="border border-border">
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-12 h-12 rounded-full object-cover border border-border"
                  />
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {member.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {member.role}
                    </p>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleDeleteMember(member.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Course Inquiries & Contact Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-secondary" />
              Training Course Inquiries ({inquiries.length})
            </CardTitle>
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
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Mail className="w-4 h-4 text-secondary" />
              Contact Messages ({messages.length})
            </CardTitle>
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
