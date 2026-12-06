import { CompassIcon, GiftIcon, HeartIcon, PlusIcon } from "lucide-react";
import NextLink from "next/link";

import { OpenCollectiveIcon, StarIcon, TagIcon } from "@/components/core";
import { SectionHeading } from "@/components/core/section";
import { ExternalLink } from "@/components/core/typography";
import {
  ProjectScore,
  ProjectTable,
} from "@/components/project-list/project-table";
import { CompactTagList } from "@/components/tag-list/compact-tag-list";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import {
  ADD_PROJECT_REQUEST_URL,
  APP_DISPLAY_NAME,
  APP_REPO_URL,
  OPEN_COLLECTIVE_URL,
  SPONSOR_URL,
} from "@/config/site";
import { formatNumber } from "@/helpers/numbers";
import { cn } from "@/lib/utils";

export function NewestProjectList({
  projects,
}: {
  projects: BestOfJS.Project[];
}) {
  return (
    <Card>
      <CardHeader>
        <SectionHeading
          icon={<GiftIcon className="size-8" />}
          title="Recently Added Projects"
          subtitle={
            <>
              Latest additions to <i>Best of JS</i>
            </>
          }
        />
      </CardHeader>
      <ProjectTable
        projects={projects}
        showDetails={false}
        metricsCell={(project) => (
          <ProjectScore project={project} sort="total" />
        )}
        footer={
          <NextLink
            href={`/projects?sort=newest`}
            passHref
            className={cn(
              buttonVariants({ variant: "link" }),
              "w-full text-base text-secondary-foreground",
            )}
          >
            View more »
          </NextLink>
        }
      />
    </Card>
  );
}

export function PopularTagsList({ tags }: { tags: BestOfJS.Tag[] }) {
  return (
    <Card>
      <CardHeader>
        <SectionHeading
          icon={<TagIcon className="size-8" />}
          title="Popular Tags"
          subtitle={<>By number of projects</>}
        />
      </CardHeader>
      <CompactTagList tags={tags} />
      <div className="border-t p-4">
        <NextLink
          href={`/tags`}
          passHref
          className={cn(
            buttonVariants({ variant: "link" }),
            "w-full text-base text-secondary-foreground",
          )}
        >
          View all tags »
        </NextLink>
      </div>
    </Card>
  );
}

export function WhyBestOfJSSection() {
  return (
    <div className="sm:px-4">
      <SectionHeading
        className="mb-4"
        icon={<CompassIcon className="size-8" />}
        title={<>Why {APP_DISPLAY_NAME}?</>}
      />
      <div className="space-y-4 pl-10 font-serif">
        <p>
          {APP_DISPLAY_NAME} is a human-curated catalog of JavaScript,
          TypeScript, and web-platform projects, maintained since 2015. Every
          day, it takes a snapshot of GitHub stars across the catalog so you can
          see which tools are gaining momentum now — over the last day, week,
          month, or year — rather than just which projects accumulated stars
          years ago.
        </p>
        <p>
          Browse by category to compare alternatives, follow monthly rankings,
          or{" "}
          <NextLink href="/about" className="underline">
            learn more about how {APP_DISPLAY_NAME} works
          </NextLink>
          .
        </p>
      </div>
    </div>
  );
}

/** `stars` is null when the repo has no star count yet — the button is hidden. */
export function BestOfJSSection({ stars }: { stars: number | null }) {
  return (
    <div className="sm:px-4">
      <SectionHeading
        className="mb-4"
        icon={<HeartIcon className="size-8" />}
        title={<>Do you find {APP_DISPLAY_NAME} useful?</>}
      />
      <p className="pl-10 font-serif">
        Star the project or become a sponsor. Thank you for your support!
      </p>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:justify-center lg:justify-between lg:pl-10">
        {stars !== null && (
          <a
            href={APP_REPO_URL}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "text-base",
            )}
          >
            Star on GitHub
            <span className="ml-4 inline-flex align-center">
              {formatNumber(stars, "full")} <StarIcon className="size-6" />
            </span>
          </a>
        )}
        <div className="flex flex-col gap-4 md:flex-row lg:ml-auto">
          <a
            href={SPONSOR_URL}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "text-base",
            )}
          >
            GitHub Sponsors
            <span className="ml-4 inline-flex align-center">
              <HeartIcon className="size-5 text-pink-500" />
            </span>
          </a>
          <a
            href={OPEN_COLLECTIVE_URL}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "text-base",
            )}
          >
            Open Collective
            <span className="ml-4 inline-flex align-center">
              <OpenCollectiveIcon aria-hidden="true" size={20} />
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function MoreProjectsSection({
  activeTotal,
  lastUpdateDate,
  total,
}: {
  activeTotal: number;
  /** Null before the daily trends pipeline has ever run. */
  lastUpdateDate: Date | null;
  total: number;
}) {
  function formatDateGMT(date: Date) {
    return date.toJSON().slice(0, 10) + " " + date.toJSON().slice(11, 16);
  }

  return (
    <div className="sm:px-4">
      <SectionHeading
        className="mb-4"
        icon={<PlusIcon className="size-8" />}
        title="Do you want more projects?"
      />
      <div className="space-y-4 pl-10 font-serif">
        <p>
          {APP_DISPLAY_NAME} tracks {formatNumber(total, "full")} open-source
          projects related to the web platform and Node.js,{" "}
          <NextLink href="/projects" className="underline">
            {formatNumber(activeTotal, "full")} of them currently active
          </NextLink>
          .
          <br />
          If you want to suggest a new project, please click on the following
          link:{" "}
          <ExternalLink url={ADD_PROJECT_REQUEST_URL}>
            recommend a new project
          </ExternalLink>
          .
        </p>
        {lastUpdateDate && (
          <p>
            Data is updated from GitHub every 24 hours, the last update was at{" "}
            <code className="relative mr-2 rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono font-semibold text-sm">
              {formatDateGMT(lastUpdateDate)}
            </code>
            (GMT).
          </p>
        )}
      </div>
    </div>
  );
}
