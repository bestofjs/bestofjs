import { isMainApp } from "@/config/apps";
import { link, text } from "@/server/markdown/format";
import { markdownResponse } from "@/server/markdown/response";
import { publicContent } from "@/server/public-content";
export function GET() {
  const content = publicContent.about;
  const { mcp } = content;
  const setup = isMainApp
    ? [
        `## ${mcp.title}`,
        text(mcp.introduction),
        `The public endpoint is \`${mcp.url}\`. ${text(mcp.connection)}`,
        ...mcp.clients.map(
          ({ title, instructions, snippet, language }) =>
            `### ${title}\n\n${text(instructions)}\n\n\`\`\`${language}\n${snippet}\n\`\`\``,
        ),
      ].join("\n\n")
    : "";
  return markdownResponse(
    `# ${content.title}\n\n${content.sections.map((section) => `## ${section.title}\n\n${section.paragraphs.map(text).join("\n\n")}\n\n${"links" in section ? section.links?.map((item) => `- ${link(item.label, item.url)}`).join("\n") : ""}`).join("\n\n")}\n\n${text(content.closing)}\n\n— ${text(content.signature)}\n\n${setup}`,
    "/about",
  );
}
