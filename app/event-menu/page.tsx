import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import MenuBg from "@/components/menulist-bg"
import ScrollUp from "@/components/menu-scroll-to-top"
import { EventMenuList } from "@/components/event-menu-list"
import { getRegularEventMenu } from "@/lib/menu-service"

export default async function RegularEventMenuPage() {
  const categories = await getRegularEventMenu()

  return (
    <main className="relative min-h-screen scroll-smooth" id="up">
      <Navigation />
      <MenuBg />
      <ScrollUp />
      <div className="pt-16">
        <section className="border-b border-border pb-6 pt-16 backdrop-blur supports-[backdrop-filter]:bg-background/65 md:pb-10 md:pt-26">
          <div className="container mx-auto px-4 text-center sm:px-6 lg:px-8">
            <h1 className="title mb-4 font-semibold tracking-tighter">
              Event <span className="font-serif font-medium italic tracking-tighter text-accent">Menu.</span>
            </h1>
            <p className="desc mx-auto max-w-2xl text-pretty">
              EOur List includes refreshing cocktails, premium spirits, chilled wines, smooth champagnes, and flavorful Dishes. Explore 😋🍟🥗🥃🍷❤️.
            </p>
            <div className="allergiesInform mx-auto mt-6 flex max-w-lg items-center justify-center gap-2 rounded-full border border-accent/10 bg-accent/5 px-4 py-2">
              <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
              <p className="text-sm font-medium text-foreground/80">Please inform staff of any allergies</p>
            </div>
          </div>
        </section>
        <EventMenuList categories={categories} menuType="regular" />
      </div>
      <div className="bg-background">
        <Footer />
      </div>
    </main>
  )
}
