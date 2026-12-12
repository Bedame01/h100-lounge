/**
 * Seeds the event menus exactly from the two supplied text price lists.
 *
 * Requires:
 * NEXT_PUBLIC_SUPABASE_URL
 * SUPABASE_SERVICE_ROLE_KEY
 *
 * Usage:
 * node scripts/seed-event-menus.mjs
 */

import { createClient } from "@supabase/supabase-js"
import { readFileSync } from "fs"
import { dirname, join } from "path"
import { fileURLToPath } from "url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, "..")

function loadEnvLocal() {
  for (const filename of [".env", ".env.local"]) {
    try {
      const raw = readFileSync(join(root, filename), "utf8")
      for (const line of raw.split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue
        const eq = trimmed.indexOf("=")
        if (eq === -1) continue
        const key = trimmed.slice(0, eq).trim()
        const valueRaw = trimmed.slice(eq + 1).trim()
        const value =
          (valueRaw.startsWith('"') && valueRaw.endsWith('"')) ||
          (valueRaw.startsWith("'") && valueRaw.endsWith("'"))
            ? valueRaw.slice(1, -1)
            : valueRaw
        if (!process.env[key]) process.env[key] = value
      }
    } catch {
      // Environment variables may already be set by the runtime.
    }
  }
}

loadEnvLocal()

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.")
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function parsePriceList(filename) {
  const text = readFileSync(join(root, filename), "utf8")
  const categories = []
  let currentCategory = null
  let displayOrder = 0

  for (const rawLine of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue

    const itemMatch = line.match(/^☐\s*(.+?)\s+—\s+₦([\d,]+)$/)
    if (itemMatch) {
      if (!currentCategory) continue
      const itemOrder = currentCategory.items.length + 1
      currentCategory.items.push({
        name: itemMatch[1].trim(),
        price: Number(itemMatch[2].replace(/,/g, "")),
        is_available: true,
        display_order: itemOrder,
      })
      continue
    }

    const numberedCategory = line.match(/^(\d+)\.?[\s]+(.+)$/)
    const namedCategory = /^(FOOD MENU:|MOCKTAIL & SMOOTHIE|COCKTAILS)$/i.test(line)
    if (numberedCategory || namedCategory) {
      const name = namedCategory
        ? line.replace(/:$/, "")
        : numberedCategory[2].trim()
      displayOrder += 1
      currentCategory = {
        name,
        slug: `event-${slugify(name)}`,
        description: null,
        display_order: displayOrder,
        category_type: "event",
        items: [],
      }
      categories.push(currentCategory)
    }
  }

  return categories.filter((category) => category.items.length > 0)
}

async function seedTable(tableName, filename) {
  const categories = parsePriceList(filename)

  for (const category of categories) {
    const { data: insertedCategory, error: categoryError } = await supabase
      .from("categories")
      .upsert(
        {
          name: category.name,
          slug: category.slug,
          description: category.description,
          display_order: category.display_order,
          category_type: "event",
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single()

    if (categoryError) throw new Error(`Category ${category.name}: ${categoryError.message}`)

    await supabase
      .from(tableName)
      .delete()
      .eq("category_id", insertedCategory.id)

    const rows = category.items.map((item) => ({
      category_id: insertedCategory.id,
      name: item.name,
      price: item.price,
      is_available: item.is_available,
      display_order: item.display_order,
    }))

    if (rows.length > 0) {
      for (let i = 0; i < rows.length; i += 50) {
        const { error } = await supabase
          .from(tableName)
          .insert(rows.slice(i, i + 50))
        if (error) throw new Error(`Items in ${category.name}: ${error.message}`)
      }
    }
  }

  return categories.reduce((total, category) => total + category.items.length, 0)
}

async function main() {
  try {
    const migration = readFileSync(join(__dirname, "009_create_event_menus.sql"), "utf8")
    await supabase.rpc("exec_sql", { query: migration })
  } catch {
    // The SQL migration must be run manually if exec_sql is unavailable.
  }

  const regularCount = await seedTable("menu_items_event", "Regular event prices.txt")
  const vipCount = await seedTable("menu_items_event_vip", "VIP event prices.txt")
  console.log(`Event menu seeded: regular=${regularCount}, VIP=${vipCount}`)
}

main().catch((error) => {
  console.error(error.message || error)
  process.exit(1)
})
