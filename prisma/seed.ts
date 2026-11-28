import { PrismaClient } from "@prisma/client";
import { addDaysISO, getTodayBrazilISO } from "../src/lib/format";

const prisma = new PrismaClient();

async function main() {
  const today = getTodayBrazilISO();

  // Limpa dados anteriores do tenant exemplo para seed idempotente
  const existing = await prisma.tenant.findUnique({
    where: { slug: "doceria-marina" },
  });
  if (existing) {
    await prisma.tenant.delete({ where: { id: existing.id } });
  }

  const tenant = await prisma.tenant.create({
    data: {
      name: "Doceria da Marina",
      slug: "doceria-marina",
      bio: "Confeitaria artesanal de pequenos lotes em São Paulo. Bolos espatulados com frutas frescas, bento cakes e brigadeiros de chocolate belga.",
      whatsapp: "5511987654321",
      pixKey: "marina@doceriadamarina.com.br",
      primaryColor: "#8E2A48",
      dailyOrderLimit: 5,
      minLeadHours: 48,
      deliveryFee: 18,
      nextOrderSeq: 1010,
      coverImageUrl: "/images/atelier-cover.png",
      avatarImageUrl: "/images/marina-portrait.png",
    },
  });

  await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "Marina Vasconcelos",
      email: "marina@doceriadamarina.com.br",
      role: "owner",
    },
  });

  // 6 Produtos
  const products = await Promise.all([
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Bolo Artesanal de Morangos Frescos",
        description:
          "Massa fofinha de baunilha Bourbon, recheio de brigadeiro branco com geleia artesanal de morango e cobertura em buttercream de merengue suíço.",
        category: "Bolos",
        imageUrl: "/images/bolo-morangos.png",
        basePrice: 175,
        customizable: true,
        sizesJson: JSON.stringify([
          { label: "Aro 15cm (12 fatias)", serves: "12 fatias", price: 175 },
          { label: "Aro 20cm (22 fatias)", serves: "22 fatias", price: 245 },
          { label: "Aro 25cm (35 fatias)", serves: "35 fatias", price: 330 },
        ]),
        active: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Bento Cake Vintage",
        description:
          "Mini bolo de 10cm na caixinha presenteável, decorado com trabalho delicado de bico pitanga e frase personalizada.",
        category: "Bento Cakes",
        imageUrl: "/images/bento-cake.png",
        basePrice: 88,
        customizable: true,
        sizesJson: JSON.stringify([
          { label: "Individual (400g)", serves: "2 a 4 fatias", price: 88 },
          { label: "Duplo (650g)", serves: "6 fatias", price: 118 },
        ]),
        active: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Caixa de Brigadeiros Gourmet",
        description:
          "Seleção artesanal feita com chocolate belga Callebaut, pistache torrado, Ninho com Nutella e framboesa.",
        category: "Doces",
        imageUrl: "/images/brigadeiros-gourmet.png",
        basePrice: 95,
        customizable: true,
        sizesJson: JSON.stringify([
          { label: "Caixa com 20 unid.", serves: "20 doces", price: 95 },
          { label: "Caixa com 40 unid.", serves: "40 doces", price: 178 },
          { label: "Cento Festa (100 unid.)", serves: "100 doces", price: 390 },
        ]),
        active: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Kit Festa Intimista",
        description:
          "Combo pensado para comemorações em casa: 1 bolo aro 15cm, 25 brigadeiros gourmet e 6 mini tortinhas de frutas.",
        category: "Kits Festa",
        imageUrl: "/images/kit-festa.png",
        basePrice: 285,
        customizable: true,
        sizesJson: JSON.stringify([
          { label: "Kit 10 pessoas", serves: "10 pessoas", price: 285 },
          { label: "Kit 20 pessoas", serves: "20 pessoas", price: 420 },
        ]),
        active: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Torta Banoffee Artesanal",
        description:
          "Base crocante de biscoito amanteigado, doce de leite cozido lentamente, bananas caramelizadas, chantilly fresco e cacau.",
        category: "Tortas",
        imageUrl: "/images/torta-banoffee.png",
        basePrice: 145,
        customizable: false,
        sizesJson: JSON.stringify([
          { label: "Forma 20cm (10 fatias)", serves: "10 fatias", price: 145 },
          { label: "Forma 25cm (16 fatias)", serves: "16 fatias", price: 195 },
        ]),
        active: true,
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Bolo Red Velvet com Frutas Vermelhas",
        description:
          "Massa aveludada de cacau suave, recheio de cream cheese frosting leve e redução de frutas vermelhas.",
        category: "Bolos",
        imageUrl: "/images/bolo-morangos.png",
        basePrice: 195,
        customizable: true,
        sizesJson: JSON.stringify([
          { label: "Aro 15cm (12 fatias)", serves: "12 fatias", price: 195 },
          { label: "Aro 20cm (22 fatias)", serves: "22 fatias", price: 265 },
        ]),
        active: true,
      },
    }),
  ]);

  const [pBoloMorango, pBento, pBrigadeiro, pKitFesta, pBanoffee, pRedVelvet] =
    products;

  // 5 Clientes
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Camila Nogueira",
        whatsapp: "11991234455",
        email: "camila.nogueira@gmail.com",
        tags: "VIP, Recorrente",
        birthday: "1992-05-14",
        address: "Rua Harmonia, 412 - Vila Madalena, SP",
        allergies: "Sem lactose",
        notes: "Prefere recheios menos doces e entrega sempre no período da manhã.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Rafael Mendonça",
        whatsapp: "11982345566",
        email: "rafael.m@outlook.com",
        tags: "Corporativo",
        birthday: "1988-11-03",
        address: "Av. Brigadeiro Faria Lima, 2100 - Pinheiros, SP",
        allergies: "",
        notes: "Encomenda kits para aniversariantes da equipe todo mês.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Beatriz Alencar",
        whatsapp: "11973456677",
        email: "bia.alencar@gmail.com",
        tags: "Casamento, VIP",
        birthday: "1995-08-22",
        address: "Rua Oscar Freire, 980 - Jardins, SP",
        allergies: "Alergia a amendoim",
        notes: "Atenção redobrada com contaminação cruzada de amendoim/castanhas.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Juliana Prado",
        whatsapp: "11964567788",
        email: "juliana.prado@uol.com.br",
        tags: "Bento Cake",
        birthday: "1999-02-19",
        address: "Rua Augusta, 1520 - Consolação, SP",
        allergies: "",
        notes: "Sempre pede mensagens divertidas no bento cake.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Fernanda Costa",
        whatsapp: "11955678899",
        email: "fer.costa@gmail.com",
        tags: "Restrição",
        birthday: "1985-12-09",
        address: "Alameda Santos, 740 - Bela Vista, SP",
        allergies: "Sem glúten",
        notes: "Usa farinha de amêndoas nas massas adaptadas.",
      },
    }),
  ]);

  const [cCamila, cRafael, cBeatriz, cJuliana, cFernanda] = customers;

  // 9 Encomendas com datas relativas ao dia atual
  const ordersData = [
    {
      code: "#CF-1001",
      customerId: cRafael.id,
      status: "entregue",
      deliveryDate: addDaysISO(today, -4),
      deliveryTime: "10:30",
      deliveryType: "entrega",
      totalAmount: 285,
      depositPaid: 285,
      notes: "Nota fiscal enviada por e-mail.",
      source: "painel",
      items: [
        {
          productId: pKitFesta.id,
          productName: pKitFesta.name,
          quantity: 1,
          unitPrice: 285,
          customizationJson: JSON.stringify({
            tamanho: "Kit 10 pessoas",
            massa: "Baunilha",
            recheio: "Ninho com Morango",
            tema: "Corporativo Minimalista",
          }),
        },
      ],
    },
    {
      code: "#CF-1002",
      customerId: cCamila.id,
      status: "entregue",
      deliveryDate: addDaysISO(today, -2),
      deliveryTime: "15:00",
      deliveryType: "retirada",
      totalAmount: 145,
      depositPaid: 145,
      notes: "Adaptado com creme vegetal.",
      source: "catalogo",
      items: [
        {
          productId: pBanoffee.id,
          productName: pBanoffee.name,
          quantity: 1,
          unitPrice: 145,
          customizationJson: JSON.stringify({
            tamanho: "Forma 20cm (10 fatias)",
          }),
        },
      ],
    },
    {
      code: "#CF-1003",
      customerId: cJuliana.id,
      status: "pronto",
      deliveryDate: today,
      deliveryTime: "11:00",
      deliveryType: "retirada",
      totalAmount: 88,
      depositPaid: 44,
      notes: "Escrever no topo: 'Sobrevivemos a mais um ano!'",
      source: "catalogo",
      items: [
        {
          productId: pBento.id,
          productName: pBento.name,
          quantity: 1,
          unitPrice: 88,
          customizationJson: JSON.stringify({
            tamanho: "Individual (400g)",
            massa: "Chocolate 50%",
            recheio: "Brigadeiro Belga",
            tema: "Vintage Creme + Cerejas",
          }),
        },
      ],
    },
    {
      code: "#CF-1004",
      customerId: cCamila.id,
      status: "producao",
      deliveryDate: today,
      deliveryTime: "14:30",
      deliveryType: "entrega",
      totalAmount: 263,
      depositPaid: 131.5,
      notes: "Usar manteiga sem lactose no buttercream e leite zero lactose no recheio.",
      source: "painel",
      items: [
        {
          productId: pBoloMorango.id,
          productName: pBoloMorango.name,
          quantity: 1,
          unitPrice: 245,
          customizationJson: JSON.stringify({
            tamanho: "Aro 20cm (22 fatias)",
            massa: "Baunilha Bourbon",
            recheio: "Creme Branco + Morangos",
            tema: "Floral Rústico",
          }),
        },
      ],
    },
    {
      code: "#CF-1005",
      customerId: cBeatriz.id,
      status: "confirmado",
      deliveryDate: today,
      deliveryTime: "17:00",
      deliveryType: "retirada",
      totalAmount: 178,
      depositPaid: 89,
      notes: "Zero contato com amendoim. Embalagem com fita vinho.",
      source: "catalogo",
      items: [
        {
          productId: pBrigadeiro.id,
          productName: pBrigadeiro.name,
          quantity: 1,
          unitPrice: 178,
          customizationJson: JSON.stringify({
            tamanho: "Caixa com 40 unid.",
            recheio: "Belga + Ninho + Framboesa",
          }),
        },
      ],
    },
    {
      code: "#CF-1006",
      customerId: cFernanda.id,
      status: "confirmado",
      deliveryDate: addDaysISO(today, 1),
      deliveryTime: "12:00",
      deliveryType: "entrega",
      totalAmount: 213,
      depositPaid: 106.5,
      notes: "Massa preparada com farinha de amêndoas (sem glúten).",
      source: "painel",
      items: [
        {
          productId: pRedVelvet.id,
          productName: pRedVelvet.name,
          quantity: 1,
          unitPrice: 195,
          customizationJson: JSON.stringify({
            tamanho: "Aro 15cm (12 fatias)",
            massa: "Red Velvet Sem Glúten",
            recheio: "Cream Cheese + Frutas Vermelhas",
            tema: "Clássico com Frutas",
          }),
        },
      ],
    },
    {
      code: "#CF-1007",
      customerId: cRafael.id,
      status: "orcamento",
      deliveryDate: addDaysISO(today, 1),
      deliveryTime: "16:00",
      deliveryType: "entrega",
      totalAmount: 438,
      depositPaid: 0,
      notes: "Aguardando aprovação do financeiro da empresa.",
      source: "catalogo",
      items: [
        {
          productId: pKitFesta.id,
          productName: pKitFesta.name,
          quantity: 1,
          unitPrice: 420,
          customizationJson: JSON.stringify({
            tamanho: "Kit 20 pessoas",
            massa: "Chocolate Belga",
            recheio: "Brigadeiro + Maracujá",
            tema: "Aniversário Escritório",
          }),
        },
      ],
    },
    {
      code: "#CF-1008",
      customerId: cJuliana.id,
      status: "confirmado",
      deliveryDate: addDaysISO(today, 2),
      deliveryTime: "15:30",
      deliveryType: "retirada",
      totalAmount: 195,
      depositPaid: 97.5,
      notes: "Torta bem gelada para viagem de 30min.",
      source: "catalogo",
      items: [
        {
          productId: pBanoffee.id,
          productName: pBanoffee.name,
          quantity: 1,
          unitPrice: 195,
          customizationJson: JSON.stringify({
            tamanho: "Forma 25cm (16 fatias)",
          }),
        },
      ],
    },
    {
      code: "#CF-1009",
      customerId: cBeatriz.id,
      status: "orcamento",
      deliveryDate: addDaysISO(today, 4),
      deliveryTime: "18:00",
      deliveryType: "retirada",
      totalAmount: 330,
      depositPaid: 0,
      notes: "Chá de cozinha íntimo, sem amendoim.",
      source: "catalogo",
      items: [
        {
          productId: pBoloMorango.id,
          productName: pBoloMorango.name,
          quantity: 1,
          unitPrice: 330,
          customizationJson: JSON.stringify({
            tamanho: "Aro 25cm (35 fatias)",
            massa: "Baunilha Bourbon",
            recheio: "Ninho + Geleia de Morango",
            tema: "Chá de Cozinha Romântico",
          }),
        },
      ],
    },
  ];

  for (const order of ordersData) {
    await prisma.order.create({
      data: {
        tenantId: tenant.id,
        customerId: order.customerId,
        code: order.code,
        status: order.status,
        deliveryDate: order.deliveryDate,
        deliveryTime: order.deliveryTime,
        deliveryType: order.deliveryType,
        totalAmount: order.totalAmount,
        depositPaid: order.depositPaid,
        notes: order.notes,
        source: order.source,
        items: {
          create: order.items.map((item) => ({
            tenantId: tenant.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            customizationJson: item.customizationJson,
          })),
        },
      },
    });
  }

  console.log(
    `Seed concluído para "${tenant.name}" (/doceria-marina): ${products.length} produtos, ${customers.length} clientes, ${ordersData.length} encomendas (hoje = ${today}).`
  );
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
