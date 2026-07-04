import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-4 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">ERP-Lite</h1>
        <p className="max-w-md text-muted-foreground">
          Open-source, multi-tenant business data platform — CRM, Inventory,
          HR, and Finance in one self-hostable app.
        </p>
      </div>
      <div className="flex gap-3">
        <Button render={<Link href="/register" />} nativeButton={false}>
          Get started
        </Button>
        <Button
          render={<Link href="/login" />}
          nativeButton={false}
          variant="outline"
        >
          Log in
        </Button>
      </div>
    </div>
  );
}
