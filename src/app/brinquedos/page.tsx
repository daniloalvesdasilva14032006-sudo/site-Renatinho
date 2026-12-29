import Link from "next/link";
import { Award, Puzzle, ShieldCheck, Sparkles } from "lucide-react";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export default async function BrinquedosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const idade = typeof sp.idade === "string" ? sp.idade : "";

  return (
    <div>
      {/* Dedicated Flagship Toys Hero Strip */}
      <section className="bg-gradient-to-r from-amber-50 via-[#FFFBF0] to-[#F4F4F5] border-b border-amber-200/70">
        <div className="mx-auto max-w-[1400px] px-4 lg:px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-extrabold text-amber-900 mb-3">
              <Puzzle className="h-3.5 w-3.5 text-amber-700" />
              ABA EXCLUSIVA DE BRINQUEDOS
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-zinc-900 leading-tight">
              Mundo dos Brinquedos: educativos, Montessori, blocos e pelúcias
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-zinc-600 max-w-2xl">
              Curadoria pensada para cada fase do desenvolvimento infantil (0 meses a 10 anos), com tintas atóxicas e certificação obrigatória do INMETRO.
            </p>

            {/* Quick Age / Category Pills */}
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { label: "Todos os Brinquedos", href: "/brinquedos" },
                { label: "Bebês 0–12m", href: "/brinquedos?idade=RN+%280-3m%29" },
                { label: "1 a 2 anos", href: "/brinquedos?idade=1-2+anos" },
                { label: "3 a 5 anos", href: "/brinquedos?idade=3-5+anos" },
                { label: "Educativos & Montessori", href: "/categoria/educativos" },
                { label: "Pelúcias", href: "/categoria/pelucias" },
                { label: "Blocos de Montar", href: "/categoria/blocos" },
                { label: "Carrinhos & Pistas", href: "/categoria/carrinhos" },
              ].map((pill) => (
                <Link
                  key={pill.label}
                  href={pill.href}
                  className="rounded-full bg-white border border-zinc-200 px-3.5 py-1.5 text-xs font-bold text-zinc-800 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white transition-colors"
                >
                  {pill.label}
                </Link>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-semibold text-zinc-700">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-amber-600" /> 100% Selo INMETRO
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0F766E]" /> Materiais Atóxicos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[var(--color-brand)]" /> 10% OFF no Pix
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-amber-200/80 shadow-md bg-white aspect-[16/10]">
              <img
                src="/images/hero-toys-world.jpg"
                alt="Aba de Brinquedos"
                className="h-full w-full object-cover object-left"
              />
            </div>
          </div>
        </div>
      </section>

      <CatalogBrowser
        title="brinquedos certificados por idade"
        subtitle="Use os filtros laterais para escolher pela faixa etária do seu filho ou tipo de brincadeira."
        breadcrumbLabel="brinquedos"
        lockedDepartment="brinquedos"
        initialAge={idade}
        badgeText="Selo INMETRO"
      />
    </div>
  );
}
