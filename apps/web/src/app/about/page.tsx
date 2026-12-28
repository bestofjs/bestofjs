import type { Metadata } from "next";
import Image from "next/image";

import {
  HeadingLink,
  PublicContent,
  PublicContentSection,
} from "@/components/public-content";
import { isMainApp } from "@/config/apps";
import { markdownMetadata } from "@/server/markdown/metadata";
import { publicContent } from "@/server/public-content";

import { CodeBlock } from "./code-block";

export const metadata: Metadata = {
  title: publicContent.about.title,
  ...markdownMetadata("/about"),
};
export default function Page() {
  const { mcp, support, closing, signature } = publicContent.about;
  return (
    <PublicContent page="about" cardClassName="px-6">
      {isMainApp && (
        <section id="mcp" className="scroll-mt-20 space-y-4">
          <h2 className="text-xl">
            <HeadingLink id="mcp" title={mcp.title} />
          </h2>
          <p>{mcp.introduction}</p>
          <p>
            The public endpoint is <code>{mcp.url}</code>. {mcp.connection}
          </p>
          {mcp.clients.map(({ title, instructions, snippet, language }) => (
            <div key={title} className="space-y-2">
              <h3 className="font-semibold">{title}</h3>
              <p>{instructions}</p>
              <CodeBlock code={snippet} language={language} />
            </div>
          ))}
        </section>
      )}
      <PublicContentSection section={support} />
      <p>
        {closing}{" "}
        <Image
          className="inline"
          src="/images/star.png"
          width={16}
          height={16}
          alt=""
        />
      </p>
      <p>— {signature}</p>
    </PublicContent>
  );
}
