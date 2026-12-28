import type { ReactNode } from "react";
import { LinkIcon } from "lucide-react";

import { PageHeading } from "@/components/core/typography";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  type PublicSectionContent,
  publicContent,
} from "@/server/public-content";

export function HeadingLink({ id, title }: { id: string; title: string }) {
  return (
    <a
      href={`#${id}`}
      className="group sm:-ms-4 relative inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-ring sm:ps-4"
    >
      <LinkIcon
        aria-hidden="true"
        className="-translate-y-1/2 absolute start-0 top-1/2 hidden size-3.5 text-muted-foreground pointer-fine:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block"
      />
      {title}
    </a>
  );
}

export function PublicContentSection({
  section: { id, title, paragraphs, links },
}: {
  section: PublicSectionContent;
}) {
  return (
    <section id={id} className={id ? "scroll-mt-20" : undefined}>
      <h2 className="mb-2 text-xl">
        {id ? <HeadingLink id={id} title={title} /> : title}
      </h2>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="mb-2">
          {paragraph}
        </p>
      ))}
      {links && (
        <ul className="list-inside list-disc space-y-1">
          {links.map((link) => (
            <li key={link.url}>
              <a className="underline" href={link.url}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PublicContent({
  page,
  children,
  cardClassName,
}: {
  page: keyof typeof publicContent;
  children?: ReactNode;
  cardClassName?: string;
}) {
  const content = publicContent[page];
  return (
    <>
      <PageHeading title={content.title} />
      <Card className={cn("space-y-6 p-4 font-serif", cardClassName)}>
        {content.sections.map((section) => (
          <PublicContentSection key={section.title} section={section} />
        ))}
        {children}
      </Card>
    </>
  );
}
