"use client";

import { useState } from "react";

import type { TagWithProjectsItem } from "@repo/core/services/tags";

import { ClientDataTable } from "@/components/ui/datatable";

import { columns } from "./columns";
import { rankAndFilterTags } from "./tag-search";

const COUNT_DESC_SORT = [{ id: "count", desc: true }];

export function TagsDataTable({ tags }: { tags: TagWithProjectsItem[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const displayTags = rankAndFilterTags(tags, searchQuery);
  const hasSearch = searchQuery.trim() !== "";

  return (
    <ClientDataTable
      columns={columns}
      data={displayTags}
      getRowId={(tag) => tag.code}
      globalFilterValue={searchQuery}
      onGlobalFilterChange={setSearchQuery}
      searchPlaceholder="Filter tags by name, code, or description..."
      initialSorting={COUNT_DESC_SORT}
      {...(hasSearch && {
        sorting: [],
        onSortingChange: () => {},
      })}
      pageSize={50}
      pageSizeOptions={[10, 25, 50, 100]}
    />
  );
}
