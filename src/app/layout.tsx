import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getStoreConfig, getDynamicProducts } from "@/lib/store-db";
import { computeBrandTheme } from "@/lib/theme";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { CepModal } from "@/components/CepModal";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStoreConfig();
  return {
    title: `${config.fullName} | Loja Oficial`,
    description:
      "Moda bebê 100% algodão, roupas infantis confortáveis, calçados e aba exclusiva de brinquedos certificados pelo INMETRO. 10% OFF no Pix e até 10x sem juros.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [config, products] = await Promise.all([getStoreConfig(), getDynamicProducts()]);
  const themeVars = computeBrandTheme(config.primaryColor, config.primaryColorDark);

  return (
    <html
      lang="pt-BR"
      className={plusJakarta.variable}
      style={themeVars as React.CSSProperties}
    >
      <body className="min-h-screen flex flex-col bg-white text-zinc-900 antialiased">
        <StoreProvider initialConfig={config} initialProducts={products}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <CepModal />
        </StoreProvider>
      </body>
    </html>
  );
}
