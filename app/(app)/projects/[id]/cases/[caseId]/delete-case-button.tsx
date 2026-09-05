"use client";

import { deleteTestCaseAction } from "@/lib/actions/test-cases";
import { Button } from "@/components/ui/button";

export function DeleteCaseButton({
  projectId,
  caseId,
}: {
  projectId: string;
  caseId: string;
}) {
  return (
    <form
      action={deleteTestCaseAction.bind(null, projectId, caseId)}
      onSubmit={(event) => {
        if (!window.confirm("Delete this test case and all of its steps?")) {
          event.preventDefault();
        }
      }}
    >
      <Button type="submit" variant="destructive">
        Delete test case
      </Button>
    </form>
  );
}
