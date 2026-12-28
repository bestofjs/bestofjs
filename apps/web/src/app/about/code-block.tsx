import { parse, render } from "sugar-high/core";
import * as json from "sugar-high/lang/json";

import { CopyCodeButton } from "@/components/ui/copy-code-button";

import "./code-block.css";

export function CodeBlock({
  code,
  language,
}: {
  code: string;
  language: "json" | "sh";
}) {
  return (
    <div className="relative rounded-md bg-muted">
      <pre className="me-11 overflow-x-auto p-3 pe-1 text-sm">
        {language === "json" ? (
          <code
            className="about-code-tokens"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Sugar High escapes the authored snippet text.
            dangerouslySetInnerHTML={{ __html: render(parse(code, json)) }}
          />
        ) : (
          <code>{code}</code>
        )}
      </pre>
      <CopyCodeButton value={code} className="absolute end-1.5 top-1.5" />
    </div>
  );
}
