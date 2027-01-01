import { linkVariants } from "@/components/ui/link";
import {
  currentApp,
  excludedTagCodes,
  hostByApp,
  type WebApp,
  webApps,
} from "@/config/apps";
import { cn } from "@/lib/utils";

import { TypeWriter } from "./typewriter";

/**
 * Always underlined, unlike other links: inside a sentence, color alone barely
 * sets the link apart from the muted text around it. Hovering darkens the
 * underline to the text color.
 */
const introLinkClassName = cn(
  linkVariants(),
  "underline underline-offset-4 hover:decoration-current",
);

/**
 * Terms cycled by the animated heading. Each one stays on screen for a few
 * seconds, so the first ones are those most visitors see. "AI tooling" depends
 * on the hidden tags: the No AI edition must not advertise what it leaves out.
 */
const topics = [
  "JavaScript",
  "TypeScript",
  "CSS",
  ...(excludedTagCodes.includes("ai") ? [] : ["AI tooling"]),
  "Node.js",
  "React",
  "Vue.js",
  "Svelte",
  "Astro",
  "Vite",
  "Bun",
];

export function HomeIntroSection() {
  const Intro = introByApp[currentApp];
  return (
    <div className="flex flex-col items-start gap-2">
      <h1 className="font-serif text-3xl leading-tight tracking-tighter md:text-4xl">
        <TypeWriter topics={topics} sleepTime={100} loop />
      </h1>
      <p className="font-serif text-lg text-muted-foreground">
        <Intro />
      </p>
    </div>
  );
}

/**
 * The intro is the one piece of copy that cannot be a per-app string: the two
 * deployments say structurally different things, each linking to the other. A
 * lookup table keeps that difference declarative — still no `if (isNoAI)` —
 * while leaving the markup where markup belongs rather than in `config/apps`.
 */
const introByApp: Record<WebApp, () => React.ReactNode> = {
  [webApps.MAIN]: MainIntro,
  [webApps.NOAI]: NoAiIntro,
};

/**
 * One line of description, no list of topics: the animated heading already
 * cycles through them, and "Why Best of JS?" further down covers the rest. That
 * leaves the second line for the No AI pointer, in plain sight, without pushing
 * the rankings down.
 */
function MainIntro() {
  return (
    <>
      A curated catalog of open source web projects, with daily GitHub trends.
      <br />
      Prefer a version without AI projects? Try the{" "}
      <a
        href={`https://${hostByApp[webApps.NOAI]}`}
        className={introLinkClassName}
      >
        No AI edition
      </a>
      .
    </>
  );
}

/**
 * Shorter than the main one, and it does not re-explain Best of JS: someone on
 * this subdomain arrived on purpose. It still names the parent site, because
 * search traffic can land here cold with no idea what it is a version *of*.
 */
function NoAiIntro() {
  return (
    <>
      The <strong className="font-semibold">No AI</strong> version of{" "}
      <a
        href={`https://${hostByApp[webApps.MAIN]}`}
        className={introLinkClassName}
      >
        Best of JS
      </a>
      :
      <br />
      the best open source projects of the web platform, minus AI tooling.
    </>
  );
}
