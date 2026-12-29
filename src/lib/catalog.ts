export type Department = "bebe" | "infantil" | "calcados" | "brinquedos";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSize {
  label: string;
  sublabel?: string;
  inStock: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  verified: boolean;
  title: string;
  comment: string;
  tags: string[];
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  department: Department;
  categories: string[];
  brand: string;
  ageRanges: string[];
  gender: "Unissex" | "Menina" | "Menino" | "Bebê";
  price: number;
  originalPrice: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  highlightTag?: string;
  badges: string[];
  freeShipping: boolean;
  isNew: boolean;
  isBestSeller: boolean;
  isOutlet: boolean;
  image: string;
  colors: ProductColor[];
  sizes: ProductSize[];
  specs: { label: string; value: string }[];
  reviews: ProductReview[];
  weightKg: number;
  inmetroCode?: string;
}

export interface MegaMenuColumn {
  title: string;
  links: { label: string; href: string }[];
}

export interface NavItem {
  label: string;
  href: string;
  isHighlight?: boolean;
  isToysTab?: boolean;
  megaMenu?: {
    columns: MegaMenuColumn[];
    featured: {
      badge: string;
      title: string;
      subtitle: string;
      href: string;
      image: string;
    };
  };
}

export const PRODUCTS: Product[] = [
  // ===================== ROUPAS DE BEBÊ (0–2 ANOS) =====================
  {
    id: "prod-01",
    slug: "kit-3-bodies-algodao-egipcio-bebe",
    sku: "CIR-BB-101",
    name: "Kit 3 Bodies Bebê Manga Curta 100% Algodão Egípcio",
    shortDescription: "Toque ultramacio, gola envelope fácil de vestir e botões livres de níquel para pele sensível.",
    description:
      "Desenvolvido especialmente para o conforto diário do recém-nascido e bebê, este kit reúne 3 bodies essenciais em suedine 100% Algodão Egípcio penteado. Possui costura plana que não marca a pele, gola americana com abertura prática para trocas rápidas e botões de pressão antialérgicos.",
    department: "bebe",
    categories: ["bebe", "recem-nascido", "enxoval", "conjuntos", "presentes", "outlet"],
    brand: "Nuvem Baby",
    ageRanges: ["RN (0-3m)", "3-6m", "6-12m", "1-2 anos"],
    gender: "Bebê",
    price: 89.9,
    originalPrice: 129.9,
    rating: 4.9,
    reviewCount: 184,
    soldCount: 940,
    highlightTag: "Campeão de vendas",
    badges: ["100% Algodão Egípcio", "Hipoalergênico"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-body-kit.jpg",
    colors: [
      { name: "Off-White / Sálvia / Terracota", hex: "#9CAF9C" },
      { name: "Off-White / Areia / Mostarda", hex: "#D6B28D" },
      { name: "Rosa Chá / Creme / Lilás", hex: "#E4B7C5" },
    ],
    sizes: [
      { label: "RN", sublabel: "0-1m", inStock: true },
      { label: "P", sublabel: "1-3m", inStock: true },
      { label: "M", sublabel: "3-6m", inStock: true },
      { label: "G", sublabel: "6-9m", inStock: true },
      { label: "GG", sublabel: "9-12m", inStock: true },
      { label: "1 ano", sublabel: "12-18m", inStock: false },
    ],
    specs: [
      { label: "Composição", value: "100% Algodão Egípcio Penteado (Suedine 210g/m²)" },
      { label: "Modelagem", value: "Gola envelope americana com abertura entrepernas" },
      { label: "Segurança", value: "Botões de pressão livres de níquel e etiqueta estampada" },
      { label: "Cuidados", value: "Lavável à máquina em ciclo suave, não encolhe" },
      { label: "Conteúdo", value: "3 bodies manga curta em cores coordenadas" },
    ],
    reviews: [
      {
        id: "r1",
        author: "Camila Fernandes",
        city: "São Paulo, SP",
        rating: 5,
        date: "14/12/2026",
        verified: true,
        title: "O tecido mais macio do enxoval!",
        comment: "Já lavei várias vezes e continua igual novo, não dá bolinha e veste super fácil no meu bebê de 4 meses.",
        tags: ["Tecido macio", "Tamanho certinho"],
      },
      {
        id: "r2",
        author: "Rafael Moura",
        city: "Curitiba, PR",
        rating: 5,
        date: "08/12/2026",
        verified: true,
        title: "Entrega rápida e acabamento impecável",
        comment: "As cores terrosas são ainda mais bonitas pessoalmente. Excelente custo-benefício pagando no Pix.",
        tags: ["Entrega rápida", "Ótimo acabamento"],
      },
    ],
    weightKg: 0.25,
  },
  {
    id: "prod-02",
    slug: "macacao-tricot-hipoalergenico-terracota-bebe",
    sku: "CIR-BB-102",
    name: "Macacão Tricot Hipoalergênico Terracota com Sapatinhos",
    shortDescription: "Trama artesanal em fio 100% algodão orgânico com botões de madeira natural e par de sapatinhos.",
    description:
      "Peça ícone para saída de maternidade e os primeiros passeios do bebê. Confeccionado em tricot leve de algodão orgânico que regula a temperatura sem aquecer demais, acompanha sapatinhos coordenados e possui abertura total frontal e entrepernas para facilitar a troca de fraldas.",
    department: "bebe",
    categories: ["bebe", "recem-nascido", "enxoval", "conjuntos", "presentes"],
    brand: "Algodão Doce",
    ageRanges: ["RN (0-3m)", "3-6m", "6-12m"],
    gender: "Bebê",
    price: 159.9,
    originalPrice: 209.9,
    rating: 5.0,
    reviewCount: 112,
    soldCount: 620,
    highlightTag: "Lançamento",
    badges: ["Algodão Orgânico", "Com Sapatinhos"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-macacao-tricot.jpg",
    colors: [
      { name: "Terracota / Creme", hex: "#C47A63" },
      { name: "Aveia Creme", hex: "#E8DFD1" },
      { name: "Verde Sálvia", hex: "#B8C7B4" },
    ],
    sizes: [
      { label: "RN", sublabel: "0-2m", inStock: true },
      { label: "P", sublabel: "2-4m", inStock: true },
      { label: "M", sublabel: "4-7m", inStock: true },
      { label: "G", sublabel: "7-10m", inStock: true },
    ],
    specs: [
      { label: "Composição", value: "100% Algodão Orgânico Certificado (Tricot Antialérgico)" },
      { label: "Fechamento", value: "Botões frontais de madeira lisa + pressão entrepernas" },
      { label: "Itens Inclusos", value: "1 Macacão Tricot + 1 Par de Sapatinhos de Tricot" },
      { label: "Conforto Térmico", value: "Ideal para todas as estações (toque respirável)" },
    ],
    reviews: [
      {
        id: "r3",
        author: "Juliana Costa",
        city: "Belo Horizonte, MG",
        rating: 5,
        date: "19/12/2026",
        verified: true,
        title: "Perfeito para saída da maternidade e fotos",
        comment: "Ficou lindo demais no meu bebê! Super macio, não pinica e o sapatinho que acompanha é uma perfeição.",
        tags: ["Tecido macio", "Acabamento premium"],
      },
    ],
    weightKg: 0.32,
  },
  {
    id: "prod-03",
    slug: "kit-saida-maternidade-4-pecas-organico",
    sku: "CIR-BB-103",
    name: "Kit Saída de Maternidade 4 Peças Algodão Orgânico + Manta",
    shortDescription: "Completo com macacão kimono, manta waffle 80x80cm, touca com nó e par de luvinhas.",
    description:
      "Presente inesquecível para chá de bebê ou para a mala da maternidade. O kit completo reúne 4 peças coordenadas em algodão orgânico com certificação antialérgica, acompanhando caixa presenteável Ciranda.",
    department: "bebe",
    categories: ["bebe", "recem-nascido", "enxoval", "presentes"],
    brand: "Algodão Doce",
    ageRanges: ["RN (0-3m)", "3-6m"],
    gender: "Bebê",
    price: 239.9,
    originalPrice: 299.9,
    rating: 5.0,
    reviewCount: 118,
    soldCount: 460,
    highlightTag: "Frete Grátis",
    badges: ["4 Peças", "Frete Grátis", "Caixa Presente"],
    freeShipping: true,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-manta-enxoval.jpg",
    colors: [
      { name: "Verde Menta", hex: "#9EBFA9" },
      { name: "Off-White Puro", hex: "#F2EFE9" },
      { name: "Pêssego Suave", hex: "#ECC3B2" },
    ],
    sizes: [
      { label: "RN", sublabel: "0-1m (até 4,5kg)", inStock: true },
      { label: "P", sublabel: "1-3m (4,5-6kg)", inStock: true },
    ],
    specs: [
      { label: "Itens Inclusos", value: "1 Macacão Kimono + 1 Manta 80x80cm + 1 Touca + 1 Par de Luvas" },
      { label: "Composição", value: "100% Algodão Orgânico Penteado" },
      { label: "Embalagem", value: "Acompanha caixa rígida de presente" },
    ],
    reviews: [
      {
        id: "r5",
        author: "Beatriz Souza",
        city: "Campinas, SP",
        rating: 5,
        date: "20/12/2026",
        verified: true,
        title: "Presente que emocionou a mamãe",
        comment: "Comprei para o chá de bebê da minha irmã, a manta waffle é maravilhosa!",
        tags: ["Ótimo para presente", "Tecido macio"],
      },
    ],
    weightKg: 0.55,
  },
  {
    id: "prod-04",
    slug: "pijama-bebe-ziper-duplo-nuvens",
    sku: "CIR-BB-104",
    name: "Pijama Bebê Macacão Zíper Duplo Estampa Nuvens e Estrelas",
    shortDescription: "Zíper bidirecional (abre de baixo para cima) para trocar a fralda de madrugada sem tirar a roupa.",
    description:
      "Projetado para noites tranquilas de mães, pais e bebês! O zíper duplo inteligente abre pela barra para trocas noturnas sem expor o peitinho do bebê ao frio. Possui punhos reversíveis e solado antiderrapante a partir do tamanho G.",
    department: "bebe",
    categories: ["bebe", "recem-nascido", "pijamas", "enxoval", "outlet"],
    brand: "Nuvem Baby",
    ageRanges: ["RN (0-3m)", "3-6m", "6-12m", "1-2 anos"],
    gender: "Bebê",
    price: 79.9,
    originalPrice: 114.9,
    rating: 4.9,
    reviewCount: 215,
    soldCount: 1120,
    highlightTag: "Campeão de vendas",
    badges: ["Zíper Duplo", "100% Algodão"],
    freeShipping: false,
    isNew: false,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-pijama-bebe-nuvem.jpg",
    colors: [
      { name: "Azul Nuvem", hex: "#A8C6DF" },
      { name: "Creme Estrelinhas", hex: "#F4EDE2" },
    ],
    sizes: [
      { label: "RN", sublabel: "0-2m", inStock: true },
      { label: "P", sublabel: "2-4m", inStock: true },
      { label: "M", sublabel: "4-7m", inStock: true },
      { label: "G", sublabel: "7-10m", inStock: true },
      { label: "GG", sublabel: "10-14m", inStock: true },
      { label: "2 anos", sublabel: "18-24m", inStock: true },
    ],
    specs: [
      { label: "Composição", value: "100% Algodão Interlock Macio" },
      { label: "Diferencial", value: "Zíper bidirecional com aba protetora interna" },
      { label: "Estampa", value: "Tinta à base d'água atóxica" },
    ],
    reviews: [
      {
        id: "r6",
        author: "Larissa Prado",
        city: "Florianópolis, SC",
        rating: 5,
        date: "17/12/2026",
        verified: true,
        title: "Zíper duplo salva a madrugada!",
        comment: "Melhor invenção da vida! Já tenho 4 pijamas desse modelo.",
        tags: ["Prático", "Tecido macio"],
      },
    ],
    weightKg: 0.22,
  },

  // ===================== ROUPAS INFANTIS (2–12 ANOS) =====================
  {
    id: "prod-05",
    slug: "vestido-infantil-linho-algodao-babados-coral",
    sku: "CIR-KD-201",
    name: "Vestido Infantil Linho & Algodão com Babados Coral",
    shortDescription: "Fresquinho, leve e elegante com forro 100% algodão e botões de madeira nas costas.",
    description:
      "Perfeito para festas, aniversários e passeios de fim de semana. A mistura nobre de linho com algodão traz caimento rodado impecável sem amassar com facilidade, mantendo a criança livre para correr e brincar com conforto.",
    department: "infantil",
    categories: ["infantil", "meninas", "presentes"],
    brand: "Teca Kids",
    ageRanges: ["1-2 anos", "3-5 anos", "6-8 anos", "9-12 anos"],
    gender: "Menina",
    price: 129.9,
    originalPrice: 179.9,
    rating: 4.9,
    reviewCount: 89,
    soldCount: 490,
    highlightTag: "Lançamento",
    badges: ["Linho & Algodão", "Forro Macio"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-vestido-linho.jpg",
    colors: [
      { name: "Coral Vibrante", hex: "#E05A47" },
      { name: "Off-White", hex: "#F5F2EB" },
      { name: "Rosa Lavanda", hex: "#D6A3B7" },
    ],
    sizes: [
      { label: "2", sublabel: "2 anos", inStock: true },
      { label: "4", sublabel: "3-4 anos", inStock: true },
      { label: "6", sublabel: "5-6 anos", inStock: true },
      { label: "8", sublabel: "7-8 anos", inStock: true },
      { label: "10", sublabel: "9-10 anos", inStock: true },
    ],
    specs: [
      { label: "Composição Externa", value: "55% Linho, 45% Algodão" },
      { label: "Forro", value: "100% Algodão Cambraia Respirável" },
      { label: "Fechamento", value: "Botões traseiros em madeira natural" },
    ],
    reviews: [
      {
        id: "r7",
        author: "Fernanda Ribeiro",
        city: "Rio de Janeiro, RJ",
        rating: 5,
        date: "15/12/2026",
        verified: true,
        title: "Cor maravilhosa e super fresquinho",
        comment: "Minha filha de 5 anos amou rodar com o vestido! O tamanho 6 ficou perfeito.",
        tags: ["Tamanho certinho", "Design estiloso"],
      },
    ],
    weightKg: 0.28,
  },
  {
    id: "prod-06",
    slug: "conjunto-infantil-moletom-colorblock-esportivo",
    sku: "CIR-KD-202",
    name: "Conjunto Infantil Moletom Colorblock Esportivo Marinho/Bordô",
    shortDescription: "Visual urbano inspirado no esporte: blusão raglan com recortes + calça jogger com bolsos.",
    description:
      "Inspirado na energia esportiva que as crianças adoram! Feito em moletom careca de toque macio (ideal para meia-estação e escola), possui punhos em ribana reforçada, bolsos laterais fundos e joelhos com costura anatômica de alta durabilidade.",
    department: "infantil",
    categories: ["infantil", "meninos", "conjuntos", "outlet"],
    brand: "Pequeno Passo",
    ageRanges: ["3-5 anos", "6-8 anos", "9-12 anos"],
    gender: "Menino",
    price: 149.9,
    originalPrice: 219.9,
    rating: 4.8,
    reviewCount: 131,
    soldCount: 680,
    highlightTag: "Campeão de vendas",
    badges: ["Resistente", "Para Escola & Passeio"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-conjunto-moletom-kids.jpg",
    colors: [
      { name: "Marinho / Bordô / Grafite", hex: "#1E3356" },
      { name: "Verde Musgo / Preto", hex: "#354F3E" },
    ],
    sizes: [
      { label: "4", sublabel: "3-4 anos", inStock: true },
      { label: "6", sublabel: "5-6 anos", inStock: true },
      { label: "8", sublabel: "7-8 anos", inStock: true },
      { label: "10", sublabel: "9-10 anos", inStock: true },
      { label: "12", sublabel: "11-12 anos", inStock: true },
    ],
    specs: [
      { label: "Composição", value: "82% Algodão, 18% Poliéster (Moletom 280g)" },
      { label: "Cintura", value: "Elástico com cordão funcional ajustável" },
      { label: "Bolsos", value: "2 bolsos frontais na calça" },
    ],
    reviews: [
      {
        id: "r8",
        author: "Thiago Nogueira",
        city: "Recife, PE",
        rating: 5,
        date: "10/12/2026",
        verified: true,
        title: "Estiloso e aguenta brincadeira pesada",
        comment: "Meu filho usa para ir à escola e brincar no parque. Tecido encorpado e muito bonito.",
        tags: ["Confortável", "Alta durabilidade"],
      },
    ],
    weightKg: 0.45,
  },
  {
    id: "prod-07",
    slug: "conjunto-verao-infantil-blusa-bordada-shorts-saia",
    sku: "CIR-KD-203",
    name: "Conjunto Verão Menina Blusa Bordada + Shorts Saia Amarelo Solar",
    shortDescription: "Blusa em laise 100% algodão com shorts-saia rodado que garante liberdade total para brincar.",
    description:
      "A cara dos dias ensolarados! Combina a delicadeza da blusa branca bordada com a praticidade do shorts-saia em linho misto amarelo solar, permitindo que a menina suba no escorregador e corra à vontade com total conforto.",
    department: "infantil",
    categories: ["infantil", "meninas", "conjuntos", "outlet"],
    brand: "Teca Kids",
    ageRanges: ["1-2 anos", "3-5 anos", "6-8 anos"],
    gender: "Menina",
    price: 109.9,
    originalPrice: 159.9,
    rating: 4.8,
    reviewCount: 63,
    soldCount: 410,
    highlightTag: "Preço só no site",
    badges: ["Shorts por baixo", "100% Algodão"],
    freeShipping: false,
    isNew: false,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-conjunto-verao-menina.jpg",
    colors: [
      { name: "Branco / Amarelo Solar", hex: "#E4B83A" },
      { name: "Branco / Rosa Chiclete", hex: "#E67E9F" },
    ],
    sizes: [
      { label: "2", sublabel: "2 anos", inStock: true },
      { label: "4", sublabel: "3-4 anos", inStock: true },
      { label: "6", sublabel: "5-6 anos", inStock: true },
      { label: "8", sublabel: "7-8 anos", inStock: true },
    ],
    specs: [
      { label: "Blusa", value: "100% Algodão Laise Bordado" },
      { label: "Shorts-Saia", value: "70% Algodão, 30% Linho com elástico macio" },
    ],
    reviews: [
      {
        id: "r10",
        author: "Mariana Lopes",
        city: "Salvador, BA",
        rating: 5,
        date: "12/12/2026",
        verified: true,
        title: "Super fresquinho para o calor",
        comment: "Amei que é shorts por baixo, muito prático para parquinho e passeio.",
        tags: ["Confortável", "Fresquinho"],
      },
    ],
    weightKg: 0.24,
  },
  {
    id: "prod-08",
    slug: "kit-3-pecas-infantil-camisetas-bermuda-sarja",
    sku: "CIR-KD-204",
    name: "Kit 3 Peças Menino: 2 Camisetas Algodão + Bermuda Sarja Cáqui",
    shortDescription: "Combinação pronta para o dia a dia: camiseta listrada, mescla básica e bermuda com regulagem interna.",
    description:
      "Praticidade máxima para montar vários looks! São duas camisetas em meia malha 100% algodão com reforço na gola que não esgarça + bermuda de sarja stretch com ajuste interno na cintura para acompanhar o crescimento.",
    department: "infantil",
    categories: ["infantil", "meninos", "conjuntos", "outlet"],
    brand: "Pequeno Passo",
    ageRanges: ["1-2 anos", "3-5 anos", "6-8 anos", "9-12 anos"],
    gender: "Menino",
    price: 119.9,
    originalPrice: 169.9,
    rating: 4.9,
    reviewCount: 152,
    soldCount: 820,
    highlightTag: "Campeão de vendas",
    badges: ["Kit 3 Peças", "Cintura Ajustável"],
    freeShipping: false,
    isNew: false,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-camiseta-polo-kit.jpg",
    colors: [
      { name: "Marinho / Mescla / Cáqui", hex: "#283D5B" },
      { name: "Verde / Branco / Marinho", hex: "#3A6B5C" },
    ],
    sizes: [
      { label: "2", sublabel: "2 anos", inStock: true },
      { label: "4", sublabel: "3-4 anos", inStock: true },
      { label: "6", sublabel: "5-6 anos", inStock: true },
      { label: "8", sublabel: "7-8 anos", inStock: true },
      { label: "10", sublabel: "9-10 anos", inStock: true },
    ],
    specs: [
      { label: "Camisetas", value: "100% Algodão Penteado (fio 30.1)" },
      { label: "Bermuda", value: "97% Algodão, 3% Elastano com regulagem interna" },
    ],
    reviews: [
      {
        id: "r11",
        author: "Lucas Andrade",
        city: "Goiânia, GO",
        rating: 5,
        date: "09/12/2026",
        verified: true,
        title: "Ótimo custo-benefício",
        comment: "As 3 peças combinam entre si e com outras roupas do guarda-roupa. Muito bem feitas.",
        tags: ["Ótimo custo-benefício", "Tamanho certinho"],
      },
    ],
    weightKg: 0.36,
  },

  // ===================== CALÇADOS INFANTIS =====================
  {
    id: "prod-09",
    slug: "tenis-infantil-esportivo-velcro-leveza-pro",
    sku: "CIR-CL-301",
    name: "Tênis Infantil Esportivo Duplo Velcro Leveza Pro",
    shortDescription: "Cabedal em mesh respirável, solado EVA ultraleve antiderrapante e calce fácil para autonomia.",
    description:
      "Inspirado na performance dos tênis esportivos, mas desenvolvido 100% para a anatomia dos pés em crescimento. Traz palmilha anatômica de espuma viscoelástica, fechamento por duplo velcro que a própria criança fecha e solado antiderrapante de alta tração.",
    department: "calcados",
    categories: ["calcados", "infantil", "meninos", "meninas", "presentes"],
    brand: "Pezinho Flex",
    ageRanges: ["3-5 anos", "6-8 anos", "9-12 anos"],
    gender: "Unissex",
    price: 169.9,
    originalPrice: 239.9,
    rating: 5.0,
    reviewCount: 204,
    soldCount: 1050,
    highlightTag: "Campeão de vendas",
    badges: ["Ultraleve", "Calce Fácil Velcro"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-tenis-kids-sport.jpg",
    colors: [
      { name: "Branco / Vermelho / Marinho", hex: "#E31C25" },
      { name: "Preto / Branco", hex: "#1F2328" },
      { name: "Rosa / Branco", hex: "#EC7A9C" },
    ],
    sizes: [
      { label: "26", inStock: true },
      { label: "27", inStock: true },
      { label: "28", inStock: true },
      { label: "29", inStock: true },
      { label: "30", inStock: true },
      { label: "31", inStock: true },
      { label: "32", inStock: true },
      { label: "33", inStock: false },
      { label: "34", inStock: true },
    ],
    specs: [
      { label: "Cabedal", value: "Mesh respirável com reforço na biqueira" },
      { label: "Solado", value: "EVA microexpandido ultraleve + borracha antiderrapante" },
      { label: "Fechamento", value: "Duplo velcro reforçado" },
      { label: "Palmilha", value: "Anatômica antibacteriana removível" },
    ],
    reviews: [
      {
        id: "r12",
        author: "Renata Carvalho",
        city: "São Paulo, SP",
        rating: 5,
        date: "22/12/2026",
        verified: true,
        title: "Levíssimo e meu filho não quer tirar do pé",
        comment: "Lembra muito tênis de corrida adulto, mas super fácil de calçar sozinho. Recomendo!",
        tags: ["Confortável", "Design estiloso para crianças"],
      },
    ],
    weightKg: 0.42,
  },

  // ===================== ABA DE BRINQUEDOS (SELO INMETRO) =====================
  {
    id: "prod-10",
    slug: "kit-presente-montessori-arco-iris-carrinho-pelucia",
    sku: "CIR-BR-401",
    name: "Kit Presente Montessori: Arco-Íris Waldorf + Carrinho + Blocos + Pelúcia",
    shortDescription: "Conjunto educativo completo em madeira atóxica + coelhinho antialérgico para estimular criatividade.",
    description:
      "O kit educativo mais completo da nossa aba de brinquedos! Une o clássico Arco-Íris Waldorf em madeira maciça com tinta atóxica à base d'água, carrinho anatômico em madeira faia, blocos criativos coloridos e coelhinho de pelúcia antialérgico — tudo com certificação INMETRO.",
    department: "brinquedos",
    categories: ["brinquedos", "educativos", "montessori", "bebe", "presentes"],
    brand: "BrincaLab",
    ageRanges: ["1-2 anos", "3-5 anos", "6-8 anos"],
    gender: "Unissex",
    price: 229.9,
    originalPrice: 319.9,
    rating: 5.0,
    reviewCount: 176,
    soldCount: 890,
    highlightTag: "Frete Grátis",
    badges: ["Selo INMETRO", "Frete Grátis", "Pedagogia Montessori"],
    freeShipping: true,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-brinquedo-montessori-arco.jpg",
    colors: [
      { name: "Arco-Íris Clássico", hex: "#E06B50" },
      { name: "Arco-Íris Pastel", hex: "#A8CBB7" },
    ],
    sizes: [{ label: "Kit Completo", sublabel: "18m a 6 anos", inStock: true }],
    specs: [
      { label: "Idade Recomendada", value: "A partir de 18 meses" },
      { label: "Certificação", value: "INMETRO CE-BRI/IQB 006429 NM 300/2002" },
      { label: "Material", value: "Madeira maciça de reflorestamento + algodão orgânico" },
      { label: "Habilidades", value: "Coordenação motora fina, equilíbrio, noção espacial e criatividade" },
    ],
    reviews: [
      {
        id: "r14",
        author: "Carolina Mendes",
        city: "São Paulo, SP",
        rating: 5,
        date: "21/12/2026",
        verified: true,
        title: "Zero telas e horas de brincadeira",
        comment: "Acabamento liso sem nenhuma farpa. Meu filho de 2 anos brinca todos os dias montando pontes pro carrinho!",
        tags: ["Criança amou", "Educativo", "Acabamento impecável"],
      },
    ],
    weightKg: 1.25,
    inmetroCode: "CE-BRI/IQB 006429",
  },
  {
    id: "prod-11",
    slug: "coelho-pelucia-antialergico-linho-algodao",
    sku: "CIR-BR-402",
    name: "Coelho de Pelúcia Antialérgico em Linho e Algodão (35 cm)",
    shortDescription: "Companheiro de soneca 0+ meses com olhos bordados seguros, toque ultramacio e macacãozinho removível.",
    description:
      "O naninha e melhor amigo dos primeiros anos! Confeccionado em linho macio e algodão orgânico com enchimento de fibra siliconada antialérgica. Não possui peças pequenas destacáveis — olhos e nariz 100% bordados e certificado desde o nascimento.",
    department: "brinquedos",
    categories: ["brinquedos", "pelucias", "bebe", "recem-nascido", "presentes", "outlet"],
    brand: "Algodão Doce",
    ageRanges: ["RN (0-3m)", "3-6m", "6-12m", "1-2 anos", "3-5 anos"],
    gender: "Unissex",
    price: 99.9,
    originalPrice: 139.9,
    rating: 4.9,
    reviewCount: 231,
    soldCount: 1210,
    highlightTag: "Campeão de vendas",
    badges: ["Selo INMETRO", "0+ Meses Seguro", "Antialérgico"],
    freeShipping: false,
    isNew: false,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-brinquedo-pelucia-coelho.jpg",
    colors: [
      { name: "Creme / Macacão Listrado Vermelho", hex: "#D64545" },
      { name: "Creme / Macacão Azul", hex: "#5C8AB5" },
    ],
    sizes: [{ label: "35 cm", sublabel: "0+ meses", inStock: true }],
    specs: [
      { label: "Idade Recomendada", value: "Desde o nascimento (0+ meses)" },
      { label: "Certificação", value: "INMETRO CE-BRI/INNAC 01844-01A" },
      { label: "Material", value: "Linho e Algodão Orgânico com enchimento hipoalergênico" },
      { label: "Lavagem", value: "Lavável à mão ou ciclo delicado" },
    ],
    reviews: [
      {
        id: "r15",
        author: "Vanessa Oliveira",
        city: "Porto Alegre, RS",
        rating: 5,
        date: "19/12/2026",
        verified: true,
        title: "Não larga mais para dormir!",
        comment: "Lindo para decorar o quartinho e super seguro porque não solta pelo nem tem botão de plástico.",
        tags: ["Criança amou", "Super seguro"],
      },
    ],
    weightKg: 0.35,
    inmetroCode: "CE-BRI/INNAC 01844-01A",
  },
  {
    id: "prod-12",
    slug: "kit-120-blocos-montar-cidade-criativa-maleta",
    sku: "CIR-BR-403",
    name: "Kit 120 Blocos de Montar Cidade Criativa com Caixa Organizadora",
    shortDescription: "Peças grandes e coloridas compatíveis com principais marcas + caixa transparente com trava para guardar.",
    description:
      "Desperte o pequeno arquiteto! São 120 blocos de encaixe preciso em plástico ABS atóxico de alta resistência, incluindo portas, janelas, árvores e rodinhas para montar casas, torres e veículos. Acompanha caixa organizadora prática.",
    department: "brinquedos",
    categories: ["brinquedos", "blocos", "educativos", "presentes", "outlet"],
    brand: "BrincaLab",
    ageRanges: ["3-5 anos", "6-8 anos", "9-12 anos"],
    gender: "Unissex",
    price: 129.9,
    originalPrice: 189.9,
    rating: 4.9,
    reviewCount: 164,
    soldCount: 910,
    highlightTag: "32% OFF",
    badges: ["Selo INMETRO", "120 Peças", "Com Caixa Organizadora"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: true,
    image: "/images/prod-brinquedo-blocos-cidade.jpg",
    colors: [{ name: "Multicolorido", hex: "#2563EB" }],
    sizes: [{ label: "120 peças", sublabel: "3+ anos", inStock: true }],
    specs: [
      { label: "Idade Recomendada", value: "3 a 9 anos" },
      { label: "Certificação", value: "INMETRO CE-BRI/BRICS 00214-21" },
      { label: "Material", value: "Plástico ABS Virgem livre de BPA e ftalatos" },
      { label: "Conteúdo", value: "120 blocos variados + caixa organizadora com tampa" },
    ],
    reviews: [
      {
        id: "r16",
        author: "Rodrigo Batista",
        city: "Belo Horizonte, MG",
        rating: 5,
        date: "14/12/2026",
        verified: true,
        title: "Encaixe perfeito e caixa muito útil",
        comment: "As peças encaixam firme sem machucar os dedos e depois a própria criança guarda tudo na caixa.",
        tags: ["Criança amou", "Ótimo custo-benefício"],
      },
    ],
    weightKg: 1.15,
    inmetroCode: "CE-BRI/BRICS 00214-21",
  },
  {
    id: "prod-13",
    slug: "pista-rampa-racing-madeira-4-carrinhos",
    sku: "CIR-BR-404",
    name: "Pista Rampa Racing em Madeira 4 Níveis com 4 Carrinhos",
    shortDescription: "Ação contínua de causa e efeito: solte o carrinho no topo e veja descer em zigue-zague!",
    description:
      "Diversão garantida para crianças pequenas! A pista vertical em madeira faia natural possui 4 rampas coloridas em zigue-zague que ensinam foco visual, rastreamento de movimento e coordenação mão-olho. Já acompanha 4 carrinhos de madeira com rodinhas deslizantes.",
    department: "brinquedos",
    categories: ["brinquedos", "carrinhos", "educativos", "montessori", "presentes"],
    brand: "BrincaLab",
    ageRanges: ["1-2 anos", "3-5 anos"],
    gender: "Unissex",
    price: 159.9,
    originalPrice: 209.9,
    rating: 4.9,
    reviewCount: 108,
    soldCount: 540,
    highlightTag: "Lançamento",
    badges: ["Selo INMETRO", "4 Carrinhos Inclusos", "Madeira Natural"],
    freeShipping: false,
    isNew: true,
    isBestSeller: true,
    isOutlet: false,
    image: "/images/prod-brinquedo-pista-carrinhos.jpg",
    colors: [{ name: "Madeira Natural / Colorido", hex: "#E15B3E" }],
    sizes: [{ label: "Pista + 4 carros", sublabel: "18m a 4 anos", inStock: true }],
    specs: [
      { label: "Idade Recomendada", value: "18 meses a 4 anos" },
      { label: "Certificação", value: "INMETRO CE-BRI/IQB 006429 NM 300/2002" },
      { label: "Dimensões", value: "30 cm (A) × 28 cm (L) × 10 cm (P)" },
    ],
    reviews: [
      {
        id: "r17",
        author: "Amanda Lima",
        city: "São José dos Campos, SP",
        rating: 5,
        date: "18/12/2026",
        verified: true,
        title: "Hipnotizante para crianças de 2 anos!",
        comment: "Meu filho solta os 4 carrinhos um atrás do outro e dá gargalhadas. Muito resistente.",
        tags: ["Criança amou", "Super resistente"],
      },
    ],
    weightKg: 1.05,
    inmetroCode: "CE-BRI/IQB 006429",
  },
];

export const CATEGORY_META: Record<
  string,
  { title: string; subtitle: string; badge?: string }
> = {
  todos: {
    title: "todos os produtos infantis, bebê e brinquedos",
    subtitle: "Moda 100% algodão para bebês e crianças + brinquedos certificados com selo INMETRO.",
  },
  "recem-nascido": {
    title: "roupas para recém-nascido e enxoval",
    subtitle: "Peças hipoalergênicas em algodão orgânico e egípcio para os primeiros meses.",
  },
  bebe: {
    title: "moda bebê (0 a 2 anos)",
    subtitle: "Bodies, macacões em tricot, pijamas com zíper duplo, saídas de maternidade e pelúcias 0+.",
  },
  meninas: {
    title: "roupas infantis para meninas",
    subtitle: "Vestidos de linho, conjuntos de verão com shorts-saia e tênis ultraleves.",
  },
  meninos: {
    title: "roupas infantis para meninos",
    subtitle: "Conjuntos de moletom esportivo, kits de camisetas + bermuda e tênis confortáveis.",
  },
  infantil: {
    title: "moda infantil (2 a 12 anos)",
    subtitle: "Looks resistentes, confortáveis e cheios de estilo para escola, parque e festa.",
  },
  calcados: {
    title: "calçados infantis",
    subtitle: "Tênis esportivos ultraleves de duplo velcro com solado antiderrapante.",
  },
  conjuntos: {
    title: "conjuntos e kits bebê e infantil",
    subtitle: "Looks completos e econômicos que facilitam o dia a dia.",
  },
  pijamas: {
    title: "pijamas e enxoval",
    subtitle: "Noites quentinhas com algodão respirável e zíper bidirecional.",
  },
  enxoval: {
    title: "enxoval de maternidade e bebê",
    subtitle: "Tudo para a mala da maternidade com toque suave e seguro.",
  },
  brinquedos: {
    title: "brinquedos educativos, pelúcias e jogos",
    subtitle: "Seleção certificada pelo INMETRO por faixa etária — de 0 meses a 10 anos.",
    badge: "Selo INMETRO",
  },
  educativos: {
    title: "brinquedos educativos e montessori",
    subtitle: "Madeira natural, coordenação motora e criatividade longe das telas.",
  },
  pelucias: {
    title: "pelúcias antialérgicas e naninhas",
    subtitle: "Companheiros seguros desde o nascimento com detalhes 100% bordados.",
  },
  blocos: {
    title: "blocos de montar e construção",
    subtitle: "Kits criativos que desenvolvem raciocínio lógico e imaginação.",
  },
  carrinhos: {
    title: "carrinhos, pistas e ação",
    subtitle: "Rampas de madeira e veículos seguros para muita diversão.",
  },
  presentes: {
    title: "presentes para bebês e crianças",
    subtitle: "Kits presenteáveis, saídas de maternidade e brinquedos inesquecíveis.",
  },
  outlet: {
    title: "outlet infantil, bebê e brinquedos",
    subtitle: "Descontos imperdíveis de até 40% OFF + 10% OFF extra no Pix.",
    badge: "ATÉ 40% OFF",
  },
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Início",
    href: "/",
  },
  {
    label: "Bebê (0–2 anos)",
    href: "/categoria/bebe",
    megaMenu: {
      columns: [
        {
          title: "Moda Bebê & Enxoval",
          links: [
            { label: "Ver Tudo de Bebê", href: "/categoria/bebe" },
            { label: "Recém-Nascido & Maternidade", href: "/categoria/recem-nascido" },
            { label: "Bodies & Macacões", href: "/categoria/bebe" },
            { label: "Pijamas Zíper Duplo", href: "/categoria/pijamas" },
          ],
        },
      ],
      featured: {
        badge: "100% ALGODÃO",
        title: "Enxoval & Moda Bebê",
        subtitle: "Peças macias com 10% OFF no Pix",
        href: "/categoria/bebe",
        image: "/images/prod-body-kit.jpg",
      },
    },
  },
  {
    label: "Infantil (2–12 anos)",
    href: "/categoria/infantil",
    megaMenu: {
      columns: [
        {
          title: "Moda Infantil",
          links: [
            { label: "Ver Tudo Infantil", href: "/categoria/infantil" },
            { label: "Meninas", href: "/categoria/meninas" },
            { label: "Meninos", href: "/categoria/meninos" },
            { label: "Calçados Kids", href: "/categoria/calcados" },
          ],
        },
      ],
      featured: {
        badge: "NOVA COLEÇÃO",
        title: "Looks Confortáveis Kids",
        subtitle: "Vestidos, conjuntos e tênis leves",
        href: "/categoria/infantil",
        image: "/images/prod-vestido-linho.jpg",
      },
    },
  },
  {
    label: "Brinquedos",
    href: "/brinquedos",
    isToysTab: true,
    megaMenu: {
      columns: [
        {
          title: "Aba de Brinquedos",
          links: [
            { label: "Todos os Brinquedos", href: "/brinquedos" },
            { label: "Educativos & Montessori", href: "/categoria/educativos" },
            { label: "Pelúcias Antialérgicas (0+)", href: "/categoria/pelucias" },
            { label: "Blocos & Carrinhos", href: "/categoria/blocos" },
          ],
        },
      ],
      featured: {
        badge: "SELO INMETRO",
        title: "Mundo dos Brinquedos",
        subtitle: "Segurança e diversão de 0 a 10 anos",
        href: "/brinquedos",
        image: "/images/prod-brinquedo-montessori-arco.jpg",
      },
    },
  },
  {
    label: "Ofertas",
    href: "/categoria/outlet",
    isHighlight: true,
  },
];

export const HERO_SLIDES = [
  {
    id: "hero-1",
    eyebrow: "COLEÇÃO BEBÊ & ENXOVAL 100% ALGODÃO",
    title: "CONFORTO PURO PARA OS PRIMEIROS PASSOS",
    subtitle: "Bodies em algodão egípcio, macacões em tricot orgânico e saídas de maternidade com +10% OFF no Pix.",
    ctaLabel: "Comprar Moda Bebê",
    ctaHref: "/categoria/bebe",
    secondaryLabel: "Ver Enxoval",
    secondaryHref: "/categoria/enxoval",
    image: "/images/hero-baby-fashion.jpg",
  },
  {
    id: "hero-2",
    eyebrow: "NOVA COLEÇÃO INFANTIL • 2 A 12 ANOS",
    title: "ESTILO E ENERGIA PARA BRINCAR O DIA TODO",
    subtitle: "Conjuntos esportivos, vestidos em linho e tênis ultraleves de calce fácil em até 10x sem juros.",
    ctaLabel: "Explorar Infantil",
    ctaHref: "/categoria/infantil",
    secondaryLabel: "Ver Calçados",
    secondaryHref: "/categoria/calcados",
    image: "/images/hero-kids-collection.jpg",
  },
  {
    id: "hero-3",
    eyebrow: "ABA EXCLUSIVA DE BRINQUEDOS • SELO INMETRO",
    title: "BRINQUEDOS QUE DESPERTAM A IMAGINAÇÃO",
    subtitle: "Linha Montessori em madeira, blocos criativos, pistas racing e pelúcias 0+ meses com até 40% OFF.",
    ctaLabel: "Ir para Brinquedos",
    ctaHref: "/brinquedos",
    secondaryLabel: "Educativos",
    secondaryHref: "/categoria/educativos",
    image: "/images/hero-toys-world.jpg",
  },
];

export const BRANDS = [
  { name: "Nuvem Baby", tagline: "Algodão Egípcio", slug: "Nuvem Baby", color: "#E31C25" },
  { name: "Algodão Doce", tagline: "Orgânico & Tricot", slug: "Algodão Doce", color: "#0F766E" },
  { name: "Teca Kids", tagline: "Moda 2 a 12 anos", slug: "Teca Kids", color: "#D97706" },
  { name: "Pezinho Flex", tagline: "Calçados Kids", slug: "Pezinho Flex", color: "#1D4ED8" },
  { name: "BrincaLab", tagline: "Brinquedos INMETRO", slug: "BrincaLab", color: "#7C3AED" },
  { name: "Pequeno Passo", tagline: "Esportivo & Dia a Dia", slug: "Pequeno Passo", color: "#18181B" },
];

export const ARTICLES = [
  {
    slug: "guia-tamanhos-bebe-infantil",
    tag: "GUIA PRÁTICO",
    title: "Como acertar o tamanho de roupas de bebê e infantil sem errar",
    excerpt: "Tabela completa por peso, altura e idade (RN a 12 anos) para comprar online com segurança.",
    readTime: "3 min de leitura",
    image: "/images/prod-body-kit.jpg",
    href: "/categoria/bebe",
  },
  {
    slug: "brinquedos-montessori-por-idade",
    tag: "BRINQUEDOS",
    title: "Brinquedos Montessori por faixa etária: o que escolher de 0 a 6 anos",
    excerpt: "Descubra como brinquedos de madeira e encaixe estimulam autonomia e criatividade longe das telas.",
    readTime: "4 min de leitura",
    image: "/images/prod-brinquedo-montessori-arco.jpg",
    href: "/brinquedos",
  },
  {
    slug: "lista-enxoval-maternidade",
    tag: "MATERNIDADE",
    title: "Checklist essencial da mala de maternidade para o recém-nascido",
    excerpt: "Quantos bodies, macacões e mantas realmente levar — sem exageros e com foco em conforto térmico.",
    readTime: "5 min de leitura",
    image: "/images/prod-manta-enxoval.jpg",
    href: "/categoria/enxoval",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function filterProducts(params: {
  q?: string;
  department?: string;
  category?: string;
  brand?: string;
  age?: string;
  size?: string;
  maxPrice?: number;
  minPrice?: number;
  onlyFreeShipping?: boolean;
  onlyOutlet?: boolean;
  sort?: string;
}): Product[] {
  let list = [...PRODUCTS];

  if (params.q) {
    const term = params.q.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.department.toLowerCase().includes(term) ||
        p.categories.some((c) => c.toLowerCase().includes(term)) ||
        p.badges.some((b) => b.toLowerCase().includes(term))
    );
  }

  if (params.department && params.department !== "todos") {
    list = list.filter((p) => p.department === params.department);
  }

  if (params.category && params.category !== "todos") {
    list = list.filter(
      (p) => p.categories.includes(params.category!) || p.department === params.category
    );
  }

  if (params.brand) {
    list = list.filter((p) => p.brand.toLowerCase() === params.brand!.toLowerCase());
  }

  if (params.age) {
    list = list.filter((p) => p.ageRanges.includes(params.age!));
  }

  if (params.size) {
    list = list.filter((p) =>
      p.sizes.some((s) => s.label.toLowerCase() === params.size!.toLowerCase() && s.inStock)
    );
  }

  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    list = list.filter((p) => p.price <= params.maxPrice!);
  }

  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    list = list.filter((p) => p.price >= params.minPrice!);
  }

  if (params.onlyFreeShipping) {
    list = list.filter((p) => p.freeShipping);
  }

  if (params.onlyOutlet) {
    list = list.filter((p) => p.isOutlet);
  }

  switch (params.sort) {
    case "menor-preco":
      list.sort((a, b) => a.price - b.price);
      break;
    case "maior-preco":
      list.sort((a, b) => b.price - a.price);
      break;
    case "maior-desconto":
      list.sort(
        (a, b) =>
          (b.originalPrice - b.price) / b.originalPrice -
          (a.originalPrice - a.price) / a.originalPrice
      );
      break;
    case "mais-vendidos":
      list.sort((a, b) => b.soldCount - a.soldCount);
      break;
    case "melhor-avaliados":
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default:
      list.sort(
        (a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) || b.soldCount - a.soldCount
      );
      break;
  }

  return list;
}
