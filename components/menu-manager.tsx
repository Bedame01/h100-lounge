"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toggleMenuItemAvailability, deleteMenuItem, deleteCategory } from "@/app/actions/admin"
import { MenuItemDialog } from "@/components/menu-item-dialog"
import { CategoryDialog } from "@/components/category-dialog"
import { Trash2, Plus, UtensilsCrossed } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { CategoryMenuType, MenuItem, MenuCategoryMeta } from "@/lib/menu-service"

interface MenuManagerProps {
  categories: MenuCategoryMeta[]
  regularItems: MenuItem[]
  vipItems: MenuItem[]
  foodCategories: MenuCategoryMeta[]
  foodItems: MenuItem[]
  cocktailsCategories: MenuCategoryMeta[]
  cocktailsItems: MenuItem[]
  mocktailsCategories: MenuCategoryMeta[]
  mocktailsItems: MenuItem[]
  eventCategories: MenuCategoryMeta[]
  eventRegularItems: MenuItem[]
  eventVipItems: MenuItem[]
}

export function MenuManager({
  categories: initialCategories,
  regularItems: initialRegularItems,
  vipItems: initialVipItems,
  foodCategories: initialFoodCategories,
  foodItems: initialFoodItems,
  cocktailsCategories: initialCocktailsCategories,
  cocktailsItems: initialCocktailsItems,
  mocktailsCategories: initialMocktailsCategories,
  mocktailsItems: initialMocktailsItems,
  eventCategories: initialEventCategories,
  eventRegularItems: initialEventRegularItems,
  eventVipItems: initialEventVipItems,
}: MenuManagerProps) {
  const [activeTab, setActiveTab] = useState<"regular" | "vip" | "food" | "cocktails" | "mocktails" | "event" | "event-vip">("regular")
  const [categories, setCategories] = useState(initialCategories)
  const [regularItems, setRegularItems] = useState(initialRegularItems)
  const [vipItems, setVipItems] = useState(initialVipItems)
  const [foodCategories, setFoodCategories] = useState(initialFoodCategories)
  const [foodItems, setFoodItems] = useState(initialFoodItems)
  const [cocktailsCategories, setCocktailsCategories] = useState(initialCocktailsCategories)
  const [cocktailsItems, setCocktailsItems] = useState(initialCocktailsItems)
  const [mocktailsCategories, setMocktailsCategories] = useState(initialMocktailsCategories)
  const [mocktailsItems, setMocktailsItems] = useState(initialMocktailsItems)
  const [eventCategories, setEventCategories] = useState(initialEventCategories)
  const [eventRegularItems, setEventRegularItems] = useState(initialEventRegularItems)
  const [eventVipItems, setEventVipItems] = useState(initialEventVipItems)
  const { toast } = useToast()

  const categoryTable = activeTab === "food" ? "food_categories" : "categories"
  const activeCategoryType: CategoryMenuType =
    activeTab === "cocktails"
      ? "cocktails"
      : activeTab === "mocktails"
        ? "mocktails"
        : activeTab === "event" || activeTab === "event-vip"
          ? "event"
          : "regular"
  const itemTable =
    activeTab === "food"
      ? "menu_items_food"
      : activeTab === "vip"
        ? "menu_items_vip"
        : activeTab === "event"
          ? "menu_items_event"
          : activeTab === "event-vip"
            ? "menu_items_event_vip"
            : activeTab === "cocktails"
              ? "menu_items_cocktails"
              : activeTab === "mocktails"
                ? "menu_items_mocktails"
                : "menu_items"

  const handleToggleAvailability = async (id: string, currentStatus: boolean, table: string) => {
    const result = await toggleMenuItemAvailability(id, !currentStatus, table as any)

    if (result.success) {
      const updater = (items: MenuItem[]) => items.map((item) => (item.id === id ? { ...item, is_available: !currentStatus } : item))

      if (table === "menu_items") setRegularItems(updater)
      if (table === "menu_items_vip") setVipItems(updater)
      if (table === "menu_items_food") setFoodItems(updater)
      if (table === "menu_items_cocktails") setCocktailsItems(updater)
      if (table === "menu_items_mocktails") setMocktailsItems(updater)
      if (table === "menu_items_event") setEventRegularItems(updater)
      if (table === "menu_items_event_vip") setEventVipItems(updater)

      toast({
        title: "Success",
        description: "Menu item availability updated",
      })
    }
  }

  const handleDeleteMenuItem = async (id: string, table: string) => {
    const result = await deleteMenuItem(id, table as any)

    if (result.success) {
      if (table === "menu_items") setRegularItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_vip") setVipItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_food") setFoodItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_cocktails") setCocktailsItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_mocktails") setMocktailsItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_event") setEventRegularItems((prev) => prev.filter((item) => item.id !== id))
      if (table === "menu_items_event_vip") setEventVipItems((prev) => prev.filter((item) => item.id !== id))

      toast({
        title: "Success",
        description: "Menu item deleted successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
  }

  const upsertCategory = (category: MenuCategoryMeta, table: string) => {
    if (table === "categories") {
      const updateCategories = (previous: MenuCategoryMeta[]) => {
        const exists = previous.some((cat) => cat.id === category.id)
        return exists
          ? previous.map((cat) => (cat.id === category.id ? category : cat))
          : [...previous, category]
      }
      const categoryType = category.category_type ?? "regular"

      if (categoryType === "regular") setCategories(updateCategories)
      if (categoryType === "cocktails") setCocktailsCategories(updateCategories)
      if (categoryType === "mocktails") setMocktailsCategories(updateCategories)
      if (categoryType === "event") setEventCategories(updateCategories)
    }

    if (table === "food_categories") {
      setFoodCategories((prev) => {
        const exists = prev.some((cat) => cat.id === category.id)
        return exists ? prev.map((cat) => (cat.id === category.id ? category : cat)) : [...prev, category]
      })
    }
  }

  const upsertMenuItem = (item: MenuItem, table: string) => {
    if (table === "menu_items") setRegularItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_vip") setVipItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_food") setFoodItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_cocktails") setCocktailsItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_mocktails") setMocktailsItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_event") setEventRegularItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
    if (table === "menu_items_event_vip") setEventVipItems((prev) => (prev.some((entry) => entry.id === item.id) ? prev.map((entry) => (entry.id === item.id ? item : entry)) : [...prev, item]))
  }

  const handleDeleteCategory = async (id: string, table: string) => {
    const result = await deleteCategory(id, table as any)

    if (result.success) {
      if (table === "categories") {
        setCategories((prev) => prev.filter((cat) => cat.id !== id))
        setRegularItems((prev) => prev.filter((item) => item.category_id !== id))
        setVipItems((prev) => prev.filter((item) => item.category_id !== id))
        setCocktailsCategories((prev) => prev.filter((cat) => cat.id !== id))
        setCocktailsItems((prev) => prev.filter((item) => item.category_id !== id))
        setMocktailsCategories((prev) => prev.filter((cat) => cat.id !== id))
        setMocktailsItems((prev) => prev.filter((item) => item.category_id !== id))
        setEventCategories((prev) => prev.filter((cat) => cat.id !== id))
        setEventRegularItems((prev) => prev.filter((item) => item.category_id !== id))
        setEventVipItems((prev) => prev.filter((item) => item.category_id !== id))
      }

      if (table === "food_categories") {
        setFoodCategories((prev) => prev.filter((cat) => cat.id !== id))
        setFoodItems((prev) => prev.filter((item) => item.category_id !== id))
      }

      toast({
        title: "Success",
        description: "Category deleted successfully",
      })
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      })
    }
  }

  const renderCategoryCards = (
    renderCategories: MenuCategoryMeta[],
    renderItems: MenuItem[],
    renderCategoryTable: string,
    renderItemTable: string,
    renderCategoryType: CategoryMenuType = "regular",
  ) => {
    if (renderCategories.length === 0) {
      return (
        <Card className="text-center py-12">
          <CardContent>
            <Plus className="mx-auto h-16 w-16 mb-4 text-muted-foreground opacity-20" />
            <h3 className="text-lg font-semibold mb-2">No categories yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Create a category to organize your menu items.</p>
            <CategoryDialog
              mode="create"
              table={renderCategoryTable as any}
              categoryType={renderCategoryType}
              onSuccess={(nextCategory) => upsertCategory(nextCategory, renderCategoryTable)}
            />
          </CardContent>
        </Card>
      )
    }

    return renderCategories.map((category) => {
      const categoryItems = renderItems.filter((item) => item.category_id === category.id)

      return (
        <Card key={category.id} className="group hover:shadow-lg transition-all duration-300 pt-0">
          <CardHeader className="bg-linear-to-r from-primary/5 to-accent/5 py-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex-1 min-w-60">
                <CardTitle className="font-serif font-medium text-xl mb-1">{category.name}</CardTitle>
                {category.description && <p className="text-sm text-muted-foreground">{category.description}</p>}
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                <CategoryDialog
                  mode="edit"
                  category={category}
                  table={renderCategoryTable as any}
                  categoryType={renderCategoryType}
                  onSuccess={(nextCategory) => upsertCategory(nextCategory, renderCategoryTable)}
                />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Category</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{category.name}"? This will also delete all menu items in
                        this category. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDeleteCategory(category.id, renderCategoryTable)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <MenuItemDialog
                  mode="create"
                  categories={renderCategories}
                  table={renderItemTable as any}
                  onSuccess={(nextItem) => upsertMenuItem(nextItem, renderItemTable)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2 max-sm:px-2.5">
            {categoryItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <UtensilsCrossed className="mx-auto h-12 w-12 mb-2 opacity-20" />
                <p className="text-sm">No items in this category</p>
                <MenuItemDialog
                  mode="create"
                  categories={renderCategories}
                  table={renderItemTable as any}
                  onSuccess={(nextItem) => upsertMenuItem(nextItem, renderItemTable)}
                />
              </div>
            ) : (
              <div className="space-y-4">
                {categoryItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between p-4 border rounded-lg hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-start gap-3 flex-wrap">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg">{item.name}</h4>
                          {item.description && (
                            <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                          )}
                          <p className="text-primary font-semibold mt-2">₦{item.price.toLocaleString()}</p>
                        </div>
                        <Badge variant={item.is_available ? "default" : "secondary"} className="text-xs bg-green-600 ">
                          {item.is_available ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`toggle-${item.id}`} className="text-sm">
                          Available
                        </Label>
                        <Switch
                          id={`toggle-${item.id}`}
                          checked={item.is_available}
                          onCheckedChange={() => handleToggleAvailability(item.id, item.is_available, renderItemTable)}
                        />
                      </div>
                      <MenuItemDialog
                        mode="edit"
                        categories={renderCategories}
                        menuItem={item}
                        table={renderItemTable as any}
                        onSuccess={(nextItem) => upsertMenuItem(nextItem, renderItemTable)}
                      />
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive ml-0 pl-0 hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Menu Item</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{item.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteMenuItem(item.id, renderItemTable)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* <div>
          <h2 className="text-2xl font-serif font-medium">Menu Management</h2>
          <p className="text-sm text-muted-foreground">Manage regular, VIP, and food menu entries in one place.</p>
        </div> */}
        <CategoryDialog
          mode="create"
          table={categoryTable}
          categoryType={activeCategoryType}
          onSuccess={(nextCategory) => upsertCategory(nextCategory, categoryTable)}
        />
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "regular" | "vip" | "food" | "cocktails" | "mocktails" | "event" | "event-vip")}>
        <TabsList className="grid h-auto w-full grid-cols-2 justify-stretch gap-1 overflow-visible p-1 sm:flex sm:flex-wrap sm:justify-start">
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="regular">Regular Menu</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="vip">VIP Menu</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="event">Regular Event</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="event-vip">VIP Event</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="food">Food Menu</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="cocktails">Cocktails</TabsTrigger>
          <TabsTrigger className="h-auto min-h-9 min-w-0 whitespace-normal px-2 py-2 text-center leading-tight sm:flex-none" value="mocktails">Mocktails</TabsTrigger>
        </TabsList>

        <TabsContent value="regular">
          {renderCategoryCards(categories, regularItems, "categories", "menu_items", "regular")}
        </TabsContent>
        <TabsContent value="vip">
          {renderCategoryCards(categories, vipItems, "categories", "menu_items_vip", "regular")}
        </TabsContent>
        <TabsContent value="event">
          {renderCategoryCards(eventCategories, eventRegularItems, "categories", "menu_items_event", "event")}
        </TabsContent>
        <TabsContent value="event-vip">
          {renderCategoryCards(eventCategories, eventVipItems, "categories", "menu_items_event_vip", "event")}
        </TabsContent>
        <TabsContent value="food">
          {renderCategoryCards(foodCategories, foodItems, "food_categories", "menu_items_food")}
        </TabsContent>
        <TabsContent value="cocktails">
          {renderCategoryCards(cocktailsCategories, cocktailsItems, "categories", "menu_items_cocktails", "cocktails")}
        </TabsContent>
        <TabsContent value="mocktails">
          {renderCategoryCards(mocktailsCategories, mocktailsItems, "categories", "menu_items_mocktails", "mocktails")}
        </TabsContent>
      </Tabs>
    </div>
  )
}
