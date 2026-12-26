"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "@/components/ui/field-error";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";
import { courseInquirySchema, validateWithSchema } from "@/lib/validation";

const EMPTY = { name: "", email: "", phone: "", notes: "" };

const FIELDS = [
  ["name", "Full Name", "text", "Enter your name"],
  ["email", "Email Address", "email", "Enter your email"],
  ["phone", "Phone Number", "tel", "Enter phone number"],
] as const;

export default function EnrollForm({
  courseId,
  courseTitle,
  requestType = "enrollment",
}: {
  courseId: number;
  courseTitle: string;
  requestType?: "inquiry" | "enrollment";
}) {
  const enrolling = requestType === "enrollment";
  const { toast } = useToast();
  const [data, setData] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldErrors = await validateWithSchema(courseInquirySchema, data);
    if (fieldErrors) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await apiFetch("/api/course-inquiries", {
        method: "POST",
        body: JSON.stringify({
          ...data,
          course_id: courseId,
          course_title: courseTitle,
          request_type: requestType,
        }),
      });
      setData(EMPTY);
      setSent(true);
    } catch (err) {
      toast({
        title: enrolling ? "Enrollment not sent" : "Inquiry not sent",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div role="status" className="text-center py-4">
        <CheckCircle2 className="w-10 h-10 text-secondary mx-auto mb-3" />
        <p className="text-sm font-bold text-foreground">
          {enrolling ? "Enrollment request received" : "Inquiry received"}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {enrolling
            ? "We will contact you to confirm your seat."
            : "We will contact you with an answer."}
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
      {FIELDS.map(([key, label, type, placeholder]) => (
        <div key={key}>
          <label
            htmlFor={`${requestType}-${key}`}
            className="block text-xs font-medium text-foreground mb-1"
          >
            {label}
          </label>
          <Input
            id={`${requestType}-${key}`}
            type={type}
            placeholder={placeholder}
            value={data[key]}
            onChange={(e) => {
              setData({ ...data, [key]: e.target.value });
              if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
            }}
          />
          <FieldError message={errors[key]} />
        </div>
      ))}
      <div>
        <label
          htmlFor={`${requestType}-notes`}
          className="block text-xs font-medium text-foreground mb-1"
        >
          Message (optional)
        </label>
        <Textarea
          id={`${requestType}-notes`}
          rows={3}
          maxLength={2000}
          placeholder="Preferred class time or questions"
          value={data.notes}
          onChange={(e) => setData({ ...data, notes: e.target.value })}
        />
      </div>
      <Button
        type="submit"
        variant="gradient"
        className="w-full"
        disabled={submitting}
      >
        {submitting ? "Submitting..." : enrolling ? "Enroll Now" : "Send Inquiry"}
        <Send className="w-3.5 h-3.5" />
      </Button>
    </form>
  );
}
