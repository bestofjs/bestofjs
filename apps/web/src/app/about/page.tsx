import type { Metadata } from "next";
import Image from "next/image";

import { PublicContent } from "@/components/public-content";
import { isMainApp } from "@/config/apps";
import { markdownMetadata } from "@/server/markdown/metadata";
import { publicContent } from "@/server/public-content";

export const metadata: Metadata = {
  title: publicContent.about.title,
  ...markdownMetadata("/about"),
};
export default function Page() {
  const { mcp } = publicContent.about;
  return (
    <PublicContent page="about">
      <p>
        {publicContent.about.closing}{" "}
        <Image
          className="inline"
          src="/images/star.png"
          width={16}
          height={16}
          alt=""
        />
      </p>
      <p>— {publicContent.about.signature}</p>
      {isMainApp && (
        <section id="mcp" className="scroll-mt-20 space-y-4">
          <h2 className="text-xl">{mcp.title}</h2>
          <p>{mcp.introduction}</p>
          <p>
            The public endpoint is <code>{mcp.url}</code>. {mcp.connection}
          </p>
          {mcp.clients.map(({ title, instructions, snippet }) => (
            <div key={title} className="space-y-2">
              <h3 className="font-semibold">{title}</h3>
              <p>{instructions}</p>
              <pre className="overflow-x-auto rounded-md bg-muted p-3 text-sm">
                <code>{snippet}</code>
              </pre>
            </div>
          ))}
        </section>
      )}
    </PublicContent>
  );
}
