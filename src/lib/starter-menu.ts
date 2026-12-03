import { prisma } from "./prisma";

export const STARTER_PRODUCTS = [
  {
    name: "Bolo Artesanal Decorado",
    category: "Bolos Decorados",
    description:
      "Massa fofinha artesanal com duas camadas generosas de recheio e cobertura em chantininho espatulado.",
    imageUrl: "/images/bolo-artesanal.jpg",
    basePrice: 155,
    customizable: true,
    sortOrder: 1,
    sizes: [
      { label: "1,5 kg (15 fatias)", delta: 0 },
      { label: "2 kg (20 fatias)", delta: 45 },
      { label: "3 kg (30 fatias)", delta: 120 },
    ],
  },
  {
    name: "Bento Cake Personalizado",
    category: "Bolos Decorados",
    description:
      "Mini bolo de 450g na caixa kraft com frase personalizada e decoração minimalista em buttercream.",
    imageUrl: "/images/bento-cake.jpg",
    basePrice: 68,
    customizable: true,
    sortOrder: 2,
    sizes: [{ label: "450g (2 a 4 fatias)", delta: 0 }],
  },
  {
    name: "Cento de Docinhos Gourmet",
    category: "Docinhos",
    description:
      "Docinhos artesanais (20g cada) com até 4 sabores: Brigadeiro Belga, Pistache, Ninho e Beijinho.",
    imageUrl: "/images/brigadeiros-gourmet.jpg",
    basePrice: 140,
    customizable: false,
    sortOrder: 3,
    sizes: [
      { label: "50 unidades", delta: -62 },
      { label: "100 unidades (Cento)", delta: 0 },
    ],
  },
  {
    name: "Caixa Presente 12 Brigadeiros",
    category: "Docinhos",
    description:
      "Caixa rígida presenteável com laço e seleção de 12 brigadeiros gourmet.",
    imageUrl: "/images/caixa-brigadeiros.jpg",
    basePrice: 46,
    customizable: false,
    sortOrder: 4,
    sizes: [
      { label: "Caixa 12 un.", delta: 0 },
      { label: "Caixa 24 un.", delta: 40 },
    ],
  },
];

export async function createStarterMenuForTenant(tenantId: string) {
  for (const item of STARTER_PRODUCTS) {
    await prisma.product.create({
      data: {
        tenantId,
        name: item.name,
        category: item.category,
        description: item.description,
        imageUrl: item.imageUrl,
        basePrice: item.basePrice,
        customizable: item.customizable,
        sizesJson: JSON.stringify(item.sizes),
        active: true,
        sortOrder: item.sortOrder,
      },
    });
  }
}
