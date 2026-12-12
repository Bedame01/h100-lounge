"use client"

import { MenuItemCard } from "@/components/menu-item-card"
import { MenuSearchAndFilter } from "@/components/menu-search-and-filter"
import type { FoodCategoryMeta, MenuCategoryMeta, MenuItem } from "@/lib/menu-service"

interface MenuListWithToggleProps {
  categories: MenuCategoryMeta[]
  regularItems: MenuItem[]
  vipItems: MenuItem[]
  foodCategories: FoodCategoryMeta[]
  foodItems: MenuItem[]
  cocktailsCategories?: MenuCategoryMeta[]
  cocktailsItems?: MenuItem[]
  mocktailsCategories?: MenuCategoryMeta[]
  mocktailsItems?: MenuItem[]
}

export function MenuListWithToggle({
  categories,
  regularItems,
  foodCategories,
  foodItems,
  cocktailsCategories = [],
  cocktailsItems = [],
  mocktailsCategories = [],
  mocktailsItems = [],
}: MenuListWithToggleProps) {
  const displayedCategories = [...categories, ...foodCategories, ...cocktailsCategories, ...mocktailsCategories]
  const displayedItems = [...regularItems, ...foodItems, ...cocktailsItems, ...mocktailsItems]

  return (
      <MenuSearchAndFilter
        categories={displayedCategories}
        items={displayedItems}
        searchLabel="menu"
      >
        {(sections) =>
          sections.map(({ category, items: categoryItems }) => (
            <section key={category.id} className="py-6 px-2 sm:px-10! lg:px-18! last:border-b-0">
              <div className="container backdrop-blur supports-[backdrop-filter]:bg-card/65 rounded-sm border border-border mx-auto px-3.5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-14 boxShadow">
                <div className="text-center mb-12">
                  <h2 className="font-serif text-2xl sm:text-3xl font-medium mb-3 priceCategory">{category.name}</h2>
                  {category.description && (
                    <p className="text-muted-foreground text-base max-w-2xl mx-auto text-pretty">{category.description}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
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
