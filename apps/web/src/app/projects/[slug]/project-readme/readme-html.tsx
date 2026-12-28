"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { CopyCodeButton } from "@/components/ui/copy-code-button";

export function ReadmeHtml({ html }: { html: string }) {
  const contentRef = useRef<HTMLDivElement>(null);
  // Keep React from replacing the code wrappers when the portals render.
  const readmeMarkup = useMemo(() => ({ __html: html }), [html]);
  const [codeBlocks, setCodeBlocks] = useState<
    { code: string; wrapper: HTMLDivElement }[]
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
      return { code: getCodeText(pre), pre, wrapper };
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
      {codeBlocks.map(({ code, wrapper }, index) =>
        createPortal(
          <CopyCodeButton value={code} className="readme-copy-button" />,
          wrapper,
          String(index),
        ),
      )}
    </>
  );
}

function getCodeText(pre: HTMLPreElement) {
  if (!pre.querySelector("br")) return pre.textContent ?? "";

  const copy = pre.cloneNode(true) as HTMLPreElement;
  for (const lineBreak of copy.querySelectorAll("br")) {
    lineBreak.replaceWith("\n");
  }
  return copy.textContent ?? "";
}
