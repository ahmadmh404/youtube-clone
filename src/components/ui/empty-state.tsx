"use client";

import {
  Empty,
  EmptyHeader,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
} from "@/components/ui/empty";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface EmptyStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface EmptyStateProps {
  heading: string;
  description?: string;
  icon: LucideIcon;
  action?: EmptyStateAction;
  compact?: boolean;
  headingLevel?: 2 | 3;
}

export function EmptyState({
  heading,
  description,
  icon: Icon,
  action,
  compact = false,
  headingLevel = 2,
}: EmptyStateProps) {
  const HeadingTag = headingLevel === 3 ? "h3" : "h2";

  return (
    <Empty className={cn("w-full min-w-0", compact && "p-6")}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyContent>
          <HeadingTag
            data-slot="empty-title"
            className={cn(
              "font-heading text-lg font-medium tracking-tight",
              "text-base font-medium",
              compact && "text-sm",
            )}
          >
            {heading}
          </HeadingTag>
          {description && (
            <EmptyDescription
              className={cn("text-xs", compact && "text-[11px]")}
            >
              {description}
            </EmptyDescription>
          )}
          {action && (
            <div className="mt-4 flex items-center gap-2">
              {action.href ? (
                <Link
                  href={action.href}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
                    compact && "px-2 py-1 text-xs",
                  )}
                >
                  {action.label}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={action.onClick}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors",
                    compact && "px-2 py-1 text-xs",
                  )}
                >
                  {action.label}
                </button>
              )}
            </div>
          )}
        </EmptyContent>
      </EmptyHeader>
    </Empty>
  );
}
