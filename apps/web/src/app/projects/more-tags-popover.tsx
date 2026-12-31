"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { ChevronDownIcon, PlusIcon } from "@/components/core";
import { badgeVariants } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type TagOption = { code: string; name: string; href: string };

type Props = {
  tags: TagOption[];
  showIcon?: boolean;
};

export function MoreTagsPopover({ tags, showIcon }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const selectTag = (tag: TagOption) => {
    setOpen(false);
    startTransition(() => {
      router.push(tag.href);
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`+${tags.length} more tags`}
        className={cn(
          badgeVariants({ variant: "outline" }),
          "h-7 gap-1 font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
      >
        +{tags.length} more
        {isPending ? (
          <Spinner className="size-3.5" />
        ) : (
          <ChevronDownIcon className="size-3.5" aria-hidden="true" />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="More tags"
        className="flex max-h-(--radix-popover-content-available-height) w-64 flex-col overflow-hidden p-0"
      >
        <Command label="Search tags" className="min-h-0 flex-1">
          <CommandInput placeholder="Search tags..." />
          <CommandList className="max-h-none min-h-0 flex-1">
            <CommandEmpty>No tags found.</CommandEmpty>
            <CommandGroup>
              {tags.map((tag) => (
                <CommandItem
                  key={tag.code}
                  value={tag.code}
                  keywords={[tag.name]}
                  onSelect={() => selectTag(tag)}
                >
                  {showIcon && <PlusIcon className="size-4" />}
                  {tag.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
