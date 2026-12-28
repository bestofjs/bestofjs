"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ReadmeHtml({ html }: { html: string }) {
  const contentRef = useRef<HTMLDivElement>(null);
  // Keep React from replacing the code wrappers when the portals render.
  const readmeMarkup = useMemo(() => ({ __html: html }), [html]);
  const [codeBlocks, setCodeBlocks] = useState<
    { pre: HTMLPreElement; wrapper: HTMLDivElement }[]
  >([]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    // Keep the button outside the scrollable code and its text selection.
    const blocks = Array.from(content.querySelectorAll("pre"), (pre) => {
      const wrapper = document.createElement("div");
      wrapper.className = "readme-code-block";
      pre.before(wrapper);
      wrapper.append(pre);
      return { pre, wrapper };
    });
    setCodeBlocks(blocks);

    return () => {
      for (const { pre, wrapper } of blocks) {
        wrapper.replaceWith(pre);
      }
    };
  }, [html]);

  return (
    <>
      <div
        ref={contentRef}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: The server supplies processed HTML from GitHub's README renderer.
        dangerouslySetInnerHTML={readmeMarkup}
      />
      {codeBlocks.map(({ pre, wrapper }, index) =>
        createPortal(<CopyCodeButton pre={pre} />, wrapper, String(index)),
      )}
    </>
  );
}

const copyFeedback = {
  idle: { Icon: CopyIcon, message: "" },
  copied: { Icon: CheckIcon, message: "Copied" },
  failed: { Icon: XIcon, message: "Unable to copy code" },
};

function CopyCodeButton({ pre }: { pre: HTMLPreElement }) {
  const [status, setStatus] = useState<keyof typeof copyFeedback>("idle");
  const { Icon, message } = copyFeedback[status];

  useEffect(() => {
    if (status === "idle") return;
    const timeout = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(pre.textContent ?? "");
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
        className="readme-copy-button hover:bg-foreground/10"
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
