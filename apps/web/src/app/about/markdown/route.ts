import { isMainApp } from "@/config/apps";
import { link, text } from "@/server/markdown/format";
import { markdownResponse } from "@/server/markdown/response";
import {
  type PublicSectionContent,
  publicContent,
} from "@/server/public-content";

function renderSection({ title, paragraphs, links }: PublicSectionContent) {
  const linkList = links?.map((item) => `- ${link(item.label, item.url)}`);
  return [
    `## ${title}`,
    ...paragraphs.map(text),
    ...(linkList?.length ? [linkList.join("\n")] : []),
  ].join("\n\n");
}

export function GET() {
  const { title, sections, mcp, support, closing, signature } =
    publicContent.about;
  const setup = isMainApp
    ? [
        `## ${mcp.title}`,
        text(mcp.introduction),
        `The public endpoint is \`${mcp.url}\`. ${text(mcp.connection)}`,
        ...mcp.clients.map(
          ({ title, instructions, snippet, language }) =>
            `### ${title}\n\n${text(instructions)}\n\n\`\`\`${language}\n${snippet}\n\`\`\``,
        ),
      ]
    : [];
  return markdownResponse(
    [
      `# ${title}`,
      ...sections.map(renderSection),
      ...setup,
      renderSection(support),
      text(closing),
      `— ${text(signature)}`,
    ].join("\n\n"),
    "/about",
  );
}
