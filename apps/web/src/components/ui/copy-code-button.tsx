"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

import { Button } from "./button";

const copyFeedback = {
  idle: { Icon: CopyIcon, message: "" },
  copied: { Icon: CheckIcon, message: "Copied" },
  failed: { Icon: XIcon, message: "Unable to copy code" },
};

export function CopyCodeButton({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const [status, setStatus] = useState<keyof typeof copyFeedback>("idle");
  const { Icon, message } = copyFeedback[status];

  useEffect(() => {
    if (status === "idle") return;
    const timeout = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn("hover:bg-foreground/10", className)}
        aria-label="Copy code"
        onClick={copyCode}
      >
        <Icon aria-hidden="true" />
      </Button>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </>
  );
}
