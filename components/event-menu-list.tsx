"use client"

import { MenuItemCard } from "@/components/menu-item-card"
import { MenuSearchAndFilter } from "@/components/menu-search-and-filter"
import type { MenuCategory } from "@/lib/menu-service"

interface EventMenuListProps {
  categories: MenuCategory[]
  menuType: "regular" | "vip"
}

export function EventMenuList({ categories, menuType }: EventMenuListProps) {
  const categoryMetadata = categories.map(({ items: _items, ...category }) => category)
  const items = categories.flatMap((category) => category.items)
  const menuName = menuType === "vip" ? "VIP event menu" : "event menu"

  return (
    <MenuSearchAndFilter categories={categoryMetadata} items={items} searchLabel={menuName}>
      {(sections) =>
        sections.map(({ category, items: categoryItems }) => (
          <section
            key={category.id}
            id={`event-category-${category.slug}`}
            className="px-2 py-6 sm:px-10 lg:px-18"
          >
            <div className="container mx-auto rounded-sm border border-border bg-card/65 px-3.5 py-8 backdrop-blur sm:px-8 sm:py-10 lg:px-10 lg:py-14 boxShadow">
              <div className="mb-12 text-center">
                <h2 className="priceCategory font-serif text-2xl font-medium sm:text-3xl">{category.name}</h2>
                {category.description && (
                  <p className="mx-auto max-w-2xl text-pretty text-base text-muted-foreground">
                    {category.description}
                  </p>
                )}
              </div>
              <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
                {categoryItems.map((item, index) => (
                  <MenuItemCard key={item.id} item={item} index={index} />
                ))}
              </div>
            </div>
          </section>
        ))
      }
    </MenuSearchAndFilter>
  )
}
