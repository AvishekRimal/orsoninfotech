"use client";

import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminSubmitActionsProps {
  isEditing: boolean;
  submitting: boolean;
  createLabel: string;
  creatingLabel: string;
  updateLabel: string;
  updatingLabel: string;
  onCancel: () => void;
}

/**
 * Shared Create/Update + Cancel action bar for Admin CMS forms with loading state.
 */
export function AdminSubmitActions({
  isEditing,
  submitting,
  createLabel,
  creatingLabel,
  updateLabel,
  updatingLabel,
  onCancel,
}: AdminSubmitActionsProps) {
  return (
    <div className="flex gap-2 pt-2">
      <Button
        type="submit"
        variant="gradient"
        size="sm"
        className="flex-1"
        loading={submitting}
      >
        {submitting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isEditing ? (
          <Save className="w-3.5 h-3.5" />
        ) : (
          <Plus className="w-3.5 h-3.5" />
        )}
        {submitting
          ? isEditing
            ? updatingLabel
            : creatingLabel
          : isEditing
            ? updateLabel
            : createLabel}
      </Button>
      {isEditing && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={submitting}
          onClick={onCancel}
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </Button>
      )}
    </div>
  );
}

interface AdminRowActionsProps {
  onEdit: () => void;
  onDelete: () => void;
  deleting?: boolean;
  disabled?: boolean;
  editLabel?: string;
  deleteLabel?: string;
}

/**
 * Shared per-row Edit and Delete icon buttons with delete spinner & disabled state.
 */
export function AdminRowActions({
  onEdit,
  onDelete,
  deleting = false,
  disabled = false,
  editLabel = "Edit item",
  deleteLabel = "Delete item",
}: AdminRowActionsProps) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={deleting || disabled}
        onClick={onEdit}
        aria-label={editLabel}
      >
        <Pencil className="w-3.5 h-3.5" />
      </Button>
      <Button
        type="button"
        variant="destructive"
        size="icon"
        loading={deleting}
        disabled={disabled}
        onClick={onDelete}
        aria-label={deleteLabel}
      >
        {deleting ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
      </Button>
    </div>
  );
}
