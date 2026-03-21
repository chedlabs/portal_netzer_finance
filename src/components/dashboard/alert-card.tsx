import { cn } from "@/lib/utils";
import { AlertTriangle, Info, CheckCircle2, XCircle } from "lucide-react";

type AlertType = "warning" | "info" | "success" | "error";

interface AlertCardProps {
  title: string;
  message: string;
  type: AlertType;
  time: string;
}

const typeConfig: Record<
  AlertType,
  { borderColor: string; iconColor: string; icon: typeof Info }
> = {
  warning: {
    borderColor: "border-l-yellow-500",
    iconColor: "text-yellow-500",
    icon: AlertTriangle,
  },
  info: {
    borderColor: "border-l-blue-500",
    iconColor: "text-blue-500",
    icon: Info,
  },
  success: {
    borderColor: "border-l-emerald-500",
    iconColor: "text-emerald-500",
    icon: CheckCircle2,
  },
  error: {
    borderColor: "border-l-red-500",
    iconColor: "text-red-500",
    icon: XCircle,
  },
};

export function AlertCard({ title, message, type, time }: AlertCardProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "bg-card backdrop-blur rounded-2xl border border-border border-l-4 p-4",
        config.borderColor
      )}
    >
      <div className="flex items-start gap-3">
        <Icon className={cn("h-5 w-5 mt-0.5 shrink-0", config.iconColor)} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-heading font-medium text-foreground truncate">
              {title}
            </p>
            <span className="text-xs text-muted-foreground shrink-0">{time}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{message}</p>
        </div>
      </div>
    </div>
  );
}
