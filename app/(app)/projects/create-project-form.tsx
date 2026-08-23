"use client";

import { useActionState, useState } from "react";
import { createProjectAction } from "@/lib/actions/projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState(
    createProjectAction,
    undefined,
  );
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const canSubmit = name.trim().length > 0 && key.trim().length > 0;

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="key">Key</Label>
        <Input
          id="key"
          name="key"
          required
          maxLength={10}
          placeholder="ATC"
          autoCapitalize="characters"
          value={key}
          onChange={(event) => setKey(event.currentTarget.value)}
        />
        <p className="text-muted-foreground text-xs">
          2–10 letters or numbers. Lowercase is saved as uppercase (`atc` →
          `ATC`).
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          className="border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 w-full min-w-0 rounded-lg border bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:ring-3"
        />
      </div>
      {state?.error ? (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending || !canSubmit}>
        {pending ? "Creating…" : "Create project"}
      </Button>
    </form>
  );
}
