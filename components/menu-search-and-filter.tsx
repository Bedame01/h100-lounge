"use client"

import { useMemo, useState, type ReactNode } from "react"
import { Search, X } from "lucide-react"
import type { FoodCategoryMeta, MenuCategoryMeta, MenuItem } from "@/lib/menu-service"

type SearchableCategory = MenuCategoryMeta | FoodCategoryMeta

interface MenuSearchAndFilterProps {
  categories: SearchableCategory[]
  items: MenuItem[]
  searchLabel: string
  children: (sections: { category: SearchableCategory; items: MenuItem[] }[]) => ReactNode
}

export function MenuSearchAndFilter({
  categories,
  items,
  searchLabel,
  children,
}: MenuSearchAndFilterProps) {
  const [query, setQuery] = useState("")
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const normalizedQuery = query.trim().toLowerCase()

  const visibleSections = useMemo(() => {
    return categories
      .map((category) => {
        const categoryMatches = normalizedQuery.length === 0 || category.name.toLowerCase().includes(normalizedQuery)
        const categoryItems = items.filter((item) => item.category_id === category.id)
        const matchingItems = categoryItems.filter(
          (item) => categoryMatches || item.name.toLowerCase().includes(normalizedQuery),
        )

        return matchingItems.length > 0 ? { category, items: matchingItems } : null
      })
      .filter((section): section is { category: SearchableCategory; items: MenuItem[] } => section !== null)
  }, [categories, items, normalizedQuery])

  const activeSection = activeCategoryId
    ? visibleSections.find((section) => section.category.id === activeCategoryId)
    : null
  const sectionsToRender = activeSection ? [activeSection] : visibleSections

  const clearSearch = () => {
    setQuery("")
    setActiveCategoryId(null)
  }

  return (
    <>
      <div className="sticky top-17.5 z-40 px-3 py-3 sm:px-6 lg:px-8">
        <div className="relative mx-auto max-w-2xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveCategoryId(null)
            }}
            placeholder={`Search ${searchLabel}`}
            aria-label={`Search ${searchLabel} items and categories`}
            className="h-12 w-full font-medium! rounded-full border border-border/70 bg-card/70 pl-12 pr-12 text-sm shadow-[0_10px_35px_rgba(0,0,0,0.08)] backdrop-blur-xl outline-none transition-[border-color,box-shadow,background-color] placeholder:text-muted-foreground focus:border-accent/50 focus:bg-card/85 focus:shadow-[0_12px_40px_rgba(243,20,4,0.10)] motion-reduce:transition-none"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      <nav
        aria-label={`${searchLabel} categories`}
        className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-3 py-4 sm:px-6 lg:px-8"
      >
        <button
          type="button"
          onClick={() => setActiveCategoryId(null)}
          aria-pressed={activeCategoryId === null}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none ${
            activeCategoryId === null
              ? "border-accent bg-accent text-accent-foreground"
              : "border-border/70 bg-card/60 text-foreground hover:border-accent/50"
          }`}
        >
          All
        </button>
        {visibleSections.map(({ category }) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setActiveCategoryId(category.id)}
            aria-pressed={activeCategoryId === category.id}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors motion-reduce:transition-none ${
              activeCategoryId === category.id
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border/70 bg-card/60 text-foreground hover:border-accent/50"
            }`}
          >
            {category.name}
          </button>
        ))}
      </nav>

      {sectionsToRender.length === 0 ? (
        <section className="py-16 text-center" role="status">
          <div className="mx-auto max-w-md rounded-3xl border border-border/70 bg-card/70 px-6 py-10 shadow-[0_18px_60px_rgba(0,0,0,0.08)] backdrop-blur-xl">
            <p className="font-serif text-xl font-medium">No menu items found</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different item or category name.</p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-5 rounded-full border border-border bg-background px-5 py-2 text-sm font-medium transition-colors hover:border-accent motion-reduce:transition-none"
            >
              Clear search
            </button>
          </div>
        </section>
      ) : (
        children(sectionsToRender)
      )}
    </>
  )
}
