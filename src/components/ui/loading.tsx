import { Skeleton } from './skeleton';

interface LoadingProps {
  message?: string;
  count?: number;
}

export function Loading({ message = 'Loading...', count = 3 }: LoadingProps) {
  return (
    <div className="space-y-4">
      <div className="py-8 text-center">
        <div className="border-primary mx-auto h-8 w-8 animate-spin rounded-full border-b-2"></div>
        <p className="text-muted-foreground mt-2">{message}</p>
      </div>

      {/* Loading skeleton cards */}
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-lg border p-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Loading spinner for buttons
export function ButtonLoading() {
  return <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-current"></div>;
}

// Loading skeleton for cards
export function CardSkeleton() {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="space-y-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
      <div className="flex justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-16" />
      </div>
    </div>
  );
}
