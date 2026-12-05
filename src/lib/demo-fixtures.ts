import { addDaysISO, todayISO } from "./format";
import type { CustomerDTO, OrderDTO, ProductDTO } from "./types";

function buildFallbackDemoProducts(tenantId: string): ProductDTO[] {
  return [
    {
      id: "demo_prod_bolo",
      tenantId,
      name: "Bolo Artesanal Decorado",
      category: "Bolos Decorados",
      description:
        "Massa fofinha artesanal com duas camadas generosas de recheio e cobertura em chantininho espatulado com acabamento delicado.",
      imageUrl: "/images/bolo-artesanal.jpg",
      basePrice: 155,
      customizable: true,
      sizes: [
        { label: "1,5 kg (15 fatias)", delta: 0 },
        { label: "2 kg (20 fatias)", delta: 45 },
        { label: "3 kg (30 fatias)", delta: 120 },
      ],
      active: true,
      sortOrder: 1,
    },
    {
      id: "demo_prod_bento",
      tenantId,
      name: "Bento Cake Personalizado",
      category: "Bolos Decorados",
      description:
        "Mini bolo de 450g na caixa kraft com papel manteiga, frase personalizada e decoração minimalista em buttercream.",
      imageUrl: "/images/bento-cake.jpg",
      basePrice: 68,
      customizable: true,
      sizes: [{ label: "450g (2 a 4 fatias)", delta: 0 }],
      active: true,
      sortOrder: 2,
    },
    {
      id: "demo_prod_docinhos",
      tenantId,
      name: "Cento de Docinhos Gourmet",
      category: "Docinhos",
      description:
        "Docinhos artesanais (20g cada) com até 4 sabores: Brigadeiro Belga, Pistache, Ninho c/ Avelã e Beijinho tostado.",
      imageUrl: "/images/brigadeiros-gourmet.jpg",
      basePrice: 140,
      customizable: false,
      sizes: [
        { label: "50 unidades", delta: -62 },
        { label: "100 unidades (Cento)", delta: 0 },
        { label: "150 unidades", delta: 65 },
      ],
      active: true,
      sortOrder: 3,
    },
    {
      id: "demo_prod_kit",
      tenantId,
      name: "Kit Festa Afetiva",
      category: "Kits Festa",
      description:
        "Bolo decorado + cupcakes combinando + docinhos gourmet coordenados na paleta da sua comemoração.",
      imageUrl: "/images/kit-festa.jpg",
      basePrice: 275,
      customizable: true,
      sizes: [
        { label: "Kit P (até 15 pessoas)", delta: 0 },
        { label: "Kit M (até 25 pessoas · Bolo 2,5 kg)", delta: 115 },
      ],
      active: true,
      sortOrder: 4,
    },
    {
      id: "demo_prod_banoffee",
      tenantId,
      name: "Torta Banoffee na Travessa",
      category: "Sobremesas",
      description:
        "Base crocante de biscoito amanteigado, doce de leite artesanal, bananas frescas e chantilly leve com toque de canela.",
      imageUrl: "/images/torta-banoffee.jpg",
      basePrice: 125,
      customizable: false,
      sizes: [
        { label: "Travessa M (1,2 kg)", delta: 0 },
        { label: "Travessa G (2 kg)", delta: 55 },
      ],
      active: true,
      sortOrder: 5,
    },
    {
      id: "demo_prod_caixa",
      tenantId,
      name: "Caixa Presente 12 Brigadeiros",
      category: "Docinhos",
      description:
        "Caixa rígida presenteável com laço de gorgurão e seleção de 12 brigadeiros gourmet.",
      imageUrl: "/images/caixa-brigadeiros.jpg",
      basePrice: 46,
      customizable: false,
      sizes: [
        { label: "Caixa 12 un.", delta: 0 },
        { label: "Caixa 24 un.", delta: 40 },
      ],
      active: true,
      sortOrder: 6,
    },
  ];
}

export function getEvergreenDemoOccupancy(
  referenceTodayISO = todayISO()
): Record<string, number> {
  return {
    [addDaysISO(referenceTodayISO, -14)]: 1,
    [addDaysISO(referenceTodayISO, -4)]: 1,
    [addDaysISO(referenceTodayISO, 0)]: 2,
    [addDaysISO(referenceTodayISO, 1)]: 2,
    [addDaysISO(referenceTodayISO, 2)]: 2,
    [addDaysISO(referenceTodayISO, 3)]: 1,
    [addDaysISO(referenceTodayISO, 5)]: 1,
  };
}

/**
 * Gera os dados completos de demonstração (clientes, pedidos e ocupação)
 * sempre ancorados na data atual em Brasília (`referenceTodayISO`), para que
 * o painel de teste nunca fique com eventos vencidos.
 */
export function buildEvergreenDemoData(
  tenantId: string,
  dbProducts: ProductDTO[] = [],
  referenceTodayISO = todayISO()
): {
  products: ProductDTO[];
  customers: CustomerDTO[];
  orders: OrderDTO[];
  occupancy: Record<string, number>;
} {
  const products =
    dbProducts.length > 0 ? dbProducts : buildFallbackDemoProducts(tenantId);

  const findProductId = (name: string, fallbackIdx: number): string | null => {
    const normalized = name.trim().toLowerCase();
    const matched = products.find(
      (p) => p.name.trim().toLowerCase() === normalized
    );
    return matched?.id ?? products[fallbackIdx]?.id ?? products[0]?.id ?? null;
  };

  const pBoloId = findProductId("Bolo Artesanal Decorado", 0);
  const pBentoId = findProductId("Bento Cake Personalizado", 1);
  const pDocinhosId = findProductId("Cento de Docinhos Gourmet", 2);
  const pKitId = findProductId("Kit Festa Afetiva", 3);
  const pBanoffeeId = findProductId("Torta Banoffee na Travessa", 4);
  const pCaixaId = findProductId("Caixa Presente 12 Brigadeiros", 5);

  const customers: CustomerDTO[] = [
    {
      id: "demo_cust_camila",
      tenantId,
      name: "Camila Ferreira",
      phone: "(11) 99123-4410",
      address: "Rua Harmonia, 412 - Vila Madalena",
      birthday: "1993-05-14",
      tags: ["VIP", "Ninho c/ Morango"],
      notes: "Prefere pouca cor no chantininho e entregas no período da tarde.",
      createdAt: `${addDaysISO(referenceTodayISO, -28)}T14:00:00.000Z`,
    },
    {
      id: "demo_cust_patricia",
      tenantId,
      name: "Patrícia Lima",
      phone: "(11) 99801-7720",
      address: "Alameda Santos, 710 - Jardins",
      birthday: "1985-12-05",
      tags: ["VIP", "Pistache"],
      notes: "Ama pistache e frutas vermelhas. Costuma retirar pessoalmente.",
      createdAt: `${addDaysISO(referenceTodayISO, -22)}T14:00:00.000Z`,
    },
    {
      id: "demo_cust_lucas",
      tenantId,
      name: "Lucas Andrade",
      phone: "(11) 98455-1209",
      address: "Av. Paulista, 1500 - Conj. 82 (Escritório)",
      birthday: "1989-11-29",
      tags: ["Corporativo"],
      notes: "Encomenda kits mensais para aniversariantes da equipe.",
      createdAt: `${addDaysISO(referenceTodayISO, -18)}T14:00:00.000Z`,
    },
    {
      id: "demo_cust_juliana",
      tenantId,
      name: "Juliana Moura",
      phone: "(11) 97220-8831",
      address: "Rua Artur de Azevedo, 890 - Pinheiros",
      birthday: "1996-08-22",
      tags: ["Sem Lactose", "Fiel"],
      notes:
        "Filha Helena (4 anos) tem sensibilidade à lactose — conferir sempre.",
      createdAt: `${addDaysISO(referenceTodayISO, -12)}T14:00:00.000Z`,
    },
    {
      id: "demo_cust_fernanda",
      tenantId,
      name: "Fernanda Costa",
      phone: "(11) 96331-0944",
      address: "Rua Fradique Coutinho, 230 - Pinheiros",
      birthday: "1991-03-07",
      tags: ["Via Catálogo"],
      notes: "Chegou pelo link na bio do Instagram.",
      createdAt: `${addDaysISO(referenceTodayISO, -3)}T14:00:00.000Z`,
    },
  ];

  const orders: OrderDTO[] = [
    {
      id: "demo_ord_1034",
      tenantId,
      customerId: "demo_cust_lucas",
      code: "#CF-1034",
      status: "entregue",
      deliveryDate: addDaysISO(referenceTodayISO, -14),
      deliveryTime: "11:00",
      deliveryType: "entrega",
      address: "Av. Paulista, 1500 - Conj. 82 (Escritório)",
      totalAmount: 293,
      depositPaid: 293,
      notes: "Evento mensal do escritório.",
      source: "painel",
      createdAt: `${addDaysISO(referenceTodayISO, -16)}T13:00:00.000Z`,
      items: [
        {
          id: "demo_item_1034_1",
          productId: pKitId,
          itemName: "Kit Festa Afetiva",
          sizeLabel: "Kit P (até 15 pessoas)",
          quantity: 1,
          unitPrice: 275,
          customization: {
            massa: "Chocolate 50% Cacau",
            recheio: "Brigadeiro Belga Meio Amargo",
            tema: "Clean corporativo",
          },
        },
      ],
    },
    {
      id: "demo_ord_1039",
      tenantId,
      customerId: "demo_cust_camila",
      code: "#CF-1039",
      status: "entregue",
      deliveryDate: addDaysISO(referenceTodayISO, -4),
      deliveryTime: "16:00",
      deliveryType: "entrega",
      address: "Rua Harmonia, 412 - Vila Madalena",
      totalAmount: 173,
      depositPaid: 173,
      notes: "Cliente elogiou muito a leveza do recheio!",
      source: "whatsapp",
      createdAt: `${addDaysISO(referenceTodayISO, -8)}T15:30:00.000Z`,
      items: [
        {
          id: "demo_item_1039_1",
          productId: pBoloId,
          itemName: "Bolo Artesanal Decorado",
          sizeLabel: "1,5 kg (15 fatias)",
          quantity: 1,
          unitPrice: 155,
          customization: {
            massa: "Baunilha Amanteigada",
            recheio: "Ninho com Morango Fresco",
            tema: "Floral clássico",
          },
        },
      ],
    },
    {
      id: "demo_ord_1042",
      tenantId,
      customerId: "demo_cust_camila",
      code: "#CF-1042",
      status: "pronto",
      deliveryDate: addDaysISO(referenceTodayISO, 0),
      deliveryTime: "15:00",
      deliveryType: "entrega",
      address: "Rua Harmonia, 412 - Vila Madalena",
      totalAmount: 218,
      depositPaid: 109,
      notes:
        'Escrever "Parabéns Sofia!" em dourado. Suspiros brancos e morangos frescos.',
      source: "painel",
      createdAt: `${addDaysISO(referenceTodayISO, -5)}T14:20:00.000Z`,
      items: [
        {
          id: "demo_item_1042_1",
          productId: pBoloId,
          itemName: "Bolo Artesanal Decorado",
          sizeLabel: "2 kg (20 fatias)",
          quantity: 1,
          unitPrice: 200,
          customization: {
            massa: "Baunilha Amanteigada",
            recheio: "Ninho com Morango Fresco",
            tema: "Jardim delicado com morangos e suspiros",
          },
        },
      ],
    },
    {
      id: "demo_ord_1043",
      tenantId,
      customerId: "demo_cust_patricia",
      code: "#CF-1043",
      status: "producao",
      deliveryDate: addDaysISO(referenceTodayISO, 0),
      deliveryTime: "17:30",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 201,
      depositPaid: 100.5,
      notes: "Decorar com pistache triturado nas laterais.",
      source: "whatsapp",
      createdAt: `${addDaysISO(referenceTodayISO, -4)}T17:10:00.000Z`,
      items: [
        {
          id: "demo_item_1043_1",
          productId: pBoloId,
          itemName: "Bolo Artesanal Decorado",
          sizeLabel: "1,5 kg (15 fatias)",
          quantity: 1,
          unitPrice: 155,
          customization: {
            massa: "Pistache",
            recheio: "Creme de Pistache",
            tema: "Minimalista verde sálvia",
          },
        },
        {
          id: "demo_item_1043_2",
          productId: pCaixaId,
          itemName: "Caixa Presente 12 Brigadeiros",
          sizeLabel: "Caixa 12 un.",
          quantity: 1,
          unitPrice: 46,
          customization: {
            tema: "Laço creme",
          },
        },
      ],
    },
    {
      id: "demo_ord_1044",
      tenantId,
      customerId: "demo_cust_lucas",
      code: "#CF-1044",
      status: "confirmado",
      deliveryDate: addDaysISO(referenceTodayISO, 1),
      deliveryTime: "10:30",
      deliveryType: "entrega",
      address: "Av. Paulista, 1500 - Conj. 82 (Escritório)",
      totalAmount: 408,
      depositPaid: 204,
      notes:
        "Aniversariantes do mês. Entregar na recepção aos cuidados de Lucas.",
      source: "painel",
      createdAt: `${addDaysISO(referenceTodayISO, -3)}T11:45:00.000Z`,
      items: [
        {
          id: "demo_item_1044_1",
          productId: pKitId,
          itemName: "Kit Festa Afetiva",
          sizeLabel: "Kit M (até 25 pessoas · Bolo 2,5 kg)",
          quantity: 1,
          unitPrice: 390,
          customization: {
            massa: "Chocolate 50% Cacau",
            recheio: "Brigadeiro Belga Meio Amargo",
            tema: "Corporativo clean com framboesas",
          },
        },
      ],
    },
    {
      id: "demo_ord_1049",
      tenantId,
      customerId: "demo_cust_fernanda",
      code: "#CF-1049",
      status: "orcamento",
      deliveryDate: addDaysISO(referenceTodayISO, 1),
      deliveryTime: "16:00",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 140,
      depositPaid: 0,
      notes: "Pedido enviado pelo Catálogo Online para chá da tarde.",
      source: "catalogo",
      createdAt: `${addDaysISO(referenceTodayISO, -1)}T18:00:00.000Z`,
      items: [
        {
          id: "demo_item_1049_1",
          productId: pDocinhosId,
          itemName: "Cento de Docinhos Gourmet",
          sizeLabel: "100 unidades (Cento)",
          quantity: 1,
          unitPrice: 140,
          customization: {
            tema: "50 Brigadeiro Belga + 50 Ninho c/ Avelã",
          },
        },
      ],
    },
    {
      id: "demo_ord_1045",
      tenantId,
      customerId: "demo_cust_fernanda",
      code: "#CF-1045",
      status: "orcamento",
      deliveryDate: addDaysISO(referenceTodayISO, 2),
      deliveryTime: "14:00",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 295,
      depositPaid: 0,
      notes:
        "Pedido enviado pelo Catálogo Online. Quer confirmar frutas frescas no topo.",
      source: "catalogo",
      createdAt: `${addDaysISO(referenceTodayISO, -1)}T16:15:00.000Z`,
      items: [
        {
          id: "demo_item_1045_1",
          productId: pBoloId,
          itemName: "Bolo Artesanal Decorado",
          sizeLabel: "1,5 kg (15 fatias)",
          quantity: 1,
          unitPrice: 155,
          customization: {
            massa: "Red Velvet",
            recheio: "Frutas Vermelhas",
            tema: "Rústico com amoras e framboesas",
          },
        },
        {
          id: "demo_item_1045_2",
          productId: pDocinhosId,
          itemName: "Cento de Docinhos Gourmet",
          sizeLabel: "100 unidades (Cento)",
          quantity: 1,
          unitPrice: 140,
          customization: {
            tema: "50 Belga + 50 Pistache e Ninho",
          },
        },
      ],
    },
    {
      id: "demo_ord_1046",
      tenantId,
      customerId: "demo_cust_juliana",
      code: "#CF-1046",
      status: "confirmado",
      deliveryDate: addDaysISO(referenceTodayISO, 2),
      deliveryTime: "16:00",
      deliveryType: "entrega",
      address: "Rua Artur de Azevedo, 890 - Pinheiros",
      totalAmount: 293,
      depositPaid: 150,
      notes: "ATENÇÃO: Receita sem lactose para a festa da Helena.",
      source: "whatsapp",
      createdAt: `${addDaysISO(referenceTodayISO, -2)}T19:00:00.000Z`,
      items: [
        {
          id: "demo_item_1046_1",
          productId: pKitId,
          itemName: "Kit Festa Afetiva",
          sizeLabel: "Kit P (até 15 pessoas)",
          quantity: 1,
          unitPrice: 275,
          customization: {
            massa: "Baunilha Amanteigada",
            recheio: "Doce de Leite com Nozes",
            tema: "Bosque encantado",
          },
        },
      ],
    },
    {
      id: "demo_ord_1047",
      tenantId,
      customerId: "demo_cust_camila",
      code: "#CF-1047",
      status: "orcamento",
      deliveryDate: addDaysISO(referenceTodayISO, 3),
      deliveryTime: "11:30",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 125,
      depositPaid: 0,
      notes: "Almoço de domingo em família.",
      source: "catalogo",
      createdAt: `${addDaysISO(referenceTodayISO, -1)}T12:30:00.000Z`,
      items: [
        {
          id: "demo_item_1047_1",
          productId: pBanoffeeId,
          itemName: "Torta Banoffee na Travessa",
          sizeLabel: "Travessa M (1,2 kg)",
          quantity: 1,
          unitPrice: 125,
          customization: {
            tema: "Pouca canela por cima",
          },
        },
      ],
    },
    {
      id: "demo_ord_1048",
      tenantId,
      customerId: "demo_cust_patricia",
      code: "#CF-1048",
      status: "confirmado",
      deliveryDate: addDaysISO(referenceTodayISO, 5),
      deliveryTime: "18:00",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 68,
      depositPaid: 68,
      notes: 'Frase no bento: "Mais um ciclo lindo!"',
      source: "catalogo",
      createdAt: `${addDaysISO(referenceTodayISO, -2)}T10:15:00.000Z`,
      items: [
        {
          id: "demo_item_1048_1",
          productId: pBentoId,
          itemName: "Bento Cake Personalizado",
          sizeLabel: "450g (2 a 4 fatias)",
          quantity: 1,
          unitPrice: 68,
          customization: {
            massa: "Chocolate 50% Cacau",
            recheio: "Maracujá Trufado",
            tema: "Guirlanda delicada de frutinhas vermelhas",
          },
        },
      ],
    },
  ];

  orders.sort((a, b) =>
    `${a.deliveryDate} ${a.deliveryTime}`.localeCompare(
      `${b.deliveryDate} ${b.deliveryTime}`
    )
  );

  const occupancy: Record<string, number> = {};
  for (const order of orders) {
    occupancy[order.deliveryDate] = (occupancy[order.deliveryDate] || 0) + 1;
  }

  return { products, customers, orders, occupancy };
}
