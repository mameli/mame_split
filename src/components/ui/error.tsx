import { AlertTriangle, RefreshCw, XCircle } from "lucide-react";
import { Button } from "./button";

interface ErrorProps {
  message: string;
  onRetry?: () => void;
  onClose?: () => void;
  variant?: "default" | "destructive";
}

export function Error({ message, onRetry, onClose, variant = "destructive" }: ErrorProps) {
  const getIcon = () => {
    if (variant === "destructive") {
      return <XCircle className="h-4 w-4" />;
    }
    return <AlertTriangle className="h-4 w-4" />;
  };

  const getVariantClass = () => {
    if (variant === "destructive") {
      return "border-destructive text-destructive";
    }
    return "border-orange-500 text-orange-700 dark:text-orange-400";
  };

  return (
    <div className={`p-4 border rounded-lg ${getVariantClass()} bg-muted/50`}>
      <div className="flex items-start gap-3">
        {getIcon()}
        <div className="flex-1">
          <p className="font-medium">{message}</p>
          {onRetry && (
            <p className="text-sm mt-1 text-muted-foreground">
              Something went wrong. Please try again.
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="flex items-center gap-1"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </Button>
          )}
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              ×
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Empty state component
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="mx-auto h-12 w-12 text-muted-foreground">
        <AlertTriangle className="h-12 w-12" />
      </div>
      <h3 className="mt-2 text-lg font-medium">{title}</h3>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      {action && (
        <div className="mt-4">
          <Button onClick={action.onClick}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}