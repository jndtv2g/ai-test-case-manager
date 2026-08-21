import Link from "next/link";
import { getUserCount } from "@/lib/services/users";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const userCount = await getUserCount();

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>
            AI Test Case Manager — email and password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <LoginForm />
          {userCount === 0 ? (
            <p className="text-muted-foreground text-sm">
              No accounts yet.{" "}
              <Link href="/register" className="text-foreground underline">
                Create the first admin account
              </Link>
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">
              Have an invite?{" "}
              <Link href="/register" className="text-foreground underline">
                Create an account
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
