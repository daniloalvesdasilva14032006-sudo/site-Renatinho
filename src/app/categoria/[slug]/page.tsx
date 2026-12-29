import { CATEGORY_META } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const meta = CATEGORY_META[slug] || {
    title: slug.replace(/-/g, " "),
    subtitle: "Confira nossa seleção especial com 10% OFF no Pix.",
  };

  return (
    <CatalogBrowser
      title={meta.title}
      subtitle={meta.subtitle}
      breadcrumbLabel={slug.replace(/-/g, " ")}
      lockedCategory={slug}
      badgeText={meta.badge}
      initialAge={typeof sp.idade === "string" ? sp.idade : ""}
      initialOutlet={slug === "outlet"}
    />
  );
}
