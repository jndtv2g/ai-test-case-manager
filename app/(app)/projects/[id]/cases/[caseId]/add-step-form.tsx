"use client";

import { useActionState, useRef } from "react";
import { addTestStepAction } from "@/lib/actions/test-cases";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const textareaClassName =
  "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full min-w-0 rounded-lg border bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3";

export function AddStepForm({
  projectId,
  caseId,
}: {
  projectId: string;
  caseId: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    async (prev: { error?: string } | undefined, formData: FormData) => {
      const result = await addTestStepAction(projectId, caseId, prev, formData);
      if (!result.error) {
        formRef.current?.reset();
      }
      return result;
    },
    undefined,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="action">Action</Label>
        <textarea
          id="action"
          name="action"
          rows={2}
          required
          maxLength={2000}
          className={textareaClassName}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="expectedResult">Expected result</Label>
        <textarea
          id="expectedResult"
          name="expectedResult"
          rows={2}
          required
          maxLength={2000}
          className={textareaClassName}
        />
      </div>
      {state?.error ? (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add step"}
      </Button>
    </form>
  );
}
