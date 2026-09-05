"use client";

import { useActionState, useState } from "react";
import {
  deleteTestStepAction,
  moveTestStepAction,
  updateTestStepAction,
} from "@/lib/actions/test-cases";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const textareaClassName =
  "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full min-w-0 rounded-lg border bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3";

type Step = {
  id: string;
  stepNumber: number;
  action: string;
  expectedResult: string;
};

function StepEditForm({
  projectId,
  caseId,
  step,
  onDone,
}: {
  projectId: string;
  caseId: string;
  step: Step;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    async (prev: { error?: string } | undefined, formData: FormData) => {
      const result = await updateTestStepAction(
        projectId,
        caseId,
        step.id,
        prev,
        formData,
      );
      if (!result.error) {
        onDone();
      }
      return result;
    },
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor={`action-${step.id}`}>Action</Label>
        <textarea
          id={`action-${step.id}`}
          name="action"
          rows={2}
          required
          defaultValue={step.action}
          className={textareaClassName}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`expected-${step.id}`}>Expected result</Label>
        <textarea
          id={`expected-${step.id}`}
          name="expectedResult"
          rows={2}
          required
          defaultValue={step.expectedResult}
          className={textareaClassName}
        />
      </div>
      {state?.error ? (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Saving…" : "Save step"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function StepList({
  projectId,
  caseId,
  steps,
  canEdit,
}: {
  projectId: string;
  caseId: string;
  steps: Step[];
  canEdit: boolean;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  if (steps.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        No steps yet.{canEdit ? " Add the first step below." : ""}
      </p>
    );
  }

  return (
    <ol className="divide-border divide-y rounded-xl border">
      {steps.map((step, index) => (
        <li key={step.id} className="space-y-3 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-muted-foreground text-xs font-medium">
              Step {step.stepNumber}
            </p>
            {canEdit ? (
              <div className="flex flex-wrap gap-1">
                <form
                  action={moveTestStepAction.bind(
                    null,
                    projectId,
                    caseId,
                    step.id,
                    "up",
                  )}
                >
                  <Button
                    type="submit"
                    size="xs"
                    variant="outline"
                    disabled={index === 0}
                  >
                    Up
                  </Button>
                </form>
                <form
                  action={moveTestStepAction.bind(
                    null,
                    projectId,
                    caseId,
                    step.id,
                    "down",
                  )}
                >
                  <Button
                    type="submit"
                    size="xs"
                    variant="outline"
                    disabled={index === steps.length - 1}
                  >
                    Down
                  </Button>
                </form>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    setEditingId(editingId === step.id ? null : step.id)
                  }
                >
                  Edit
                </Button>
                <form
                  action={deleteTestStepAction.bind(
                    null,
                    projectId,
                    caseId,
                    step.id,
                  )}
                  onSubmit={(event) => {
                    if (!window.confirm("Delete this step?")) {
                      event.preventDefault();
                    }
                  }}
                >
                  <Button type="submit" size="xs" variant="destructive">
                    Delete
                  </Button>
                </form>
              </div>
            ) : null}
          </div>
          {editingId === step.id ? (
            <StepEditForm
              projectId={projectId}
              caseId={caseId}
              step={step}
              onDone={() => setEditingId(null)}
            />
          ) : (
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Action</p>
                <p className="whitespace-pre-wrap">{step.action}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Expected result</p>
                <p className="whitespace-pre-wrap">{step.expectedResult}</p>
              </div>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
