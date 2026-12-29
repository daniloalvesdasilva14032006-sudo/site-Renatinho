import { CatalogBrowser } from "@/components/CatalogBrowser";

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const dept = typeof sp.dept === "string" ? sp.dept : "";
  const marca = typeof sp.marca === "string" ? sp.marca : "";
  const idade = typeof sp.idade === "string" ? sp.idade : "";
  const maxPreco = typeof sp.maxPreco === "string" ? Number(sp.maxPreco) : undefined;
  const outlet = sp.outlet === "1";

  const title = q
    ? `resultados para "${q}"`
    : marca
      ? `produtos ${marca}`
      : maxPreco
        ? `ofertas até R$ ${maxPreco}`
        : "todos os produtos infantis, bebê e brinquedos";

  return (
    <CatalogBrowser
      title={title}
      subtitle="Filtre por idade, tamanho, marca ou faixa de preço — 10% OFF no Pix em todo o site."
      breadcrumbLabel={q || marca || "catálogo completo"}
      lockedDepartment={dept || undefined}
      initialQuery={q}
      initialBrand={marca}
      initialAge={idade}
      initialMaxPrice={maxPreco && !Number.isNaN(maxPreco) ? maxPreco : undefined}
      initialOutlet={outlet}
    />
  );
}
