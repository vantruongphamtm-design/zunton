import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  totalPages,
  basePath,
}: {
  page: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        {page <= 1 ? (
          <Button variant="outline" disabled>
            Previous
          </Button>
        ) : (
          <Button
            render={<Link href={`${basePath}?page=${page - 1}`} />}
            nativeButton={false}
            variant="outline"
          >
            Previous
          </Button>
        )}
        {page >= totalPages ? (
          <Button variant="outline" disabled>
            Next
          </Button>
        ) : (
          <Button
            render={<Link href={`${basePath}?page=${page + 1}`} />}
            nativeButton={false}
            variant="outline"
          >
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
