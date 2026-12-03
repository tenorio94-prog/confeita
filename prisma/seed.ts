import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function addDaysISO(offset: number): string {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function main() {
  const existing = await prisma.tenant.findUnique({
    where: { slug: "doceria-marina" },
  });

  if (existing) {
    console.log("Seed já aplicado para tenant:", existing.slug);
    return;
  }

  const tenant = await prisma.tenant.create({
    data: {
      name: "Doceria da Marina",
      slug: "doceria-marina",
      bio: "Bolos artesanais, bento cakes, docinhos gourmet e kits festa feitos sob encomenda com ingredientes selecionados.",
      whatsapp: "(11) 98765-4321",
      pixKey: "financeiro@doceriamarina.com.br",
      primaryColor: "#8E2A48",
      dailyOrderLimit: 5,
      minLeadHours: 48,
      deliveryFee: 18,
      nextOrderSeq: 1050,
      isDemo: true,
    },
  });

  await prisma.user.create({
    data: {
      tenantId: tenant.id,
      name: "Marina Oliveira",
      email: "marina@doceriamarina.com.br",
      role: "OWNER",
    },
  });

  const [pBolo, pBento, pDocinhos, pKit, pBanoffee, pCaixa] = await Promise.all([
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Bolo Artesanal Decorado",
        category: "Bolos Decorados",
        description:
          "Massa fofinha artesanal com duas camadas generosas de recheio e cobertura em chantininho espatulado com acabamento delicado.",
        imageUrl: "/images/bolo-artesanal.jpg",
        basePrice: 155,
        customizable: true,
        sortOrder: 1,
        sizesJson: JSON.stringify([
          { label: "1,5 kg (15 fatias)", delta: 0 },
          { label: "2 kg (20 fatias)", delta: 45 },
          { label: "3 kg (30 fatias)", delta: 120 },
        ]),
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Bento Cake Personalizado",
        category: "Bolos Decorados",
        description:
          "Mini bolo de 450g na caixa kraft com papel manteiga, frase personalizada e decoração minimalista em buttercream.",
        imageUrl: "/images/bento-cake.jpg",
        basePrice: 68,
        customizable: true,
        sortOrder: 2,
        sizesJson: JSON.stringify([{ label: "450g (2 a 4 fatias)", delta: 0 }]),
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Cento de Docinhos Gourmet",
        category: "Docinhos",
        description:
          "Docinhos artesanais (20g cada) com até 4 sabores: Brigadeiro Belga, Pistache, Ninho c/ Avelã e Beijinho tostado.",
        imageUrl: "/images/brigadeiros-gourmet.jpg",
        basePrice: 140,
        customizable: false,
        sortOrder: 3,
        sizesJson: JSON.stringify([
          { label: "50 unidades", delta: -62 },
          { label: "100 unidades (Cento)", delta: 0 },
          { label: "150 unidades", delta: 65 },
        ]),
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Kit Festa Afetiva",
        category: "Kits Festa",
        description:
          "Bolo decorado + cupcakes combinando + docinhos gourmet coordenados na paleta da sua comemoração.",
        imageUrl: "/images/kit-festa.jpg",
        basePrice: 275,
        customizable: true,
        sortOrder: 4,
        sizesJson: JSON.stringify([
          { label: "Kit P (até 15 pessoas)", delta: 0 },
          { label: "Kit M (até 25 pessoas · Bolo 2,5 kg)", delta: 115 },
        ]),
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Torta Banoffee na Travessa",
        category: "Sobremesas",
        description:
          "Base crocante de biscoito amanteigado, doce de leite artesanal, bananas frescas e chantilly leve com toque de canela.",
        imageUrl: "/images/torta-banoffee.jpg",
        basePrice: 125,
        customizable: false,
        sortOrder: 5,
        sizesJson: JSON.stringify([
          { label: "Travessa M (1,2 kg)", delta: 0 },
          { label: "Travessa G (2 kg)", delta: 55 },
        ]),
      },
    }),
    prisma.product.create({
      data: {
        tenantId: tenant.id,
        name: "Caixa Presente 12 Brigadeiros",
        category: "Docinhos",
        description:
          "Caixa rígida presenteável com laço de gorgurão e seleção de 12 brigadeiros gourmet.",
        imageUrl: "/images/caixa-brigadeiros.jpg",
        basePrice: 46,
        customizable: false,
        sortOrder: 6,
        sizesJson: JSON.stringify([
          { label: "Caixa 12 un.", delta: 0 },
          { label: "Caixa 24 un.", delta: 40 },
        ]),
      },
    }),
  ]);

  const [cCamila, cLucas, cJuliana, cFernanda, cPatricia] = await Promise.all([
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Camila Ferreira",
        phone: "(11) 99123-4410",
        address: "Rua Harmonia, 412 - Vila Madalena",
        birthday: "1993-05-14",
        tagsJson: JSON.stringify(["VIP", "Ninho c/ Morango"]),
        notes: "Prefere pouca cor no chantininho e entregas no período da tarde.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Lucas Andrade",
        phone: "(11) 98455-1209",
        address: "Av. Paulista, 1500 - Conj. 82 (Escritório)",
        birthday: "1989-11-29",
        tagsJson: JSON.stringify(["Corporativo"]),
        notes: "Encomenda kits mensais para aniversariantes da equipe.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Juliana Moura",
        phone: "(11) 97220-8831",
        address: "Rua Artur de Azevedo, 890 - Pinheiros",
        birthday: "1996-08-22",
        tagsJson: JSON.stringify(["Sem Lactose", "Fiel"]),
        notes: "Filha Helena (4 anos) tem sensibilidade à lactose — conferir sempre.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Fernanda Costa",
        phone: "(11) 96331-0944",
        address: "Rua Fradique Coutinho, 230 - Pinheiros",
        birthday: "1991-03-07",
        tagsJson: JSON.stringify(["Via Catálogo"]),
        notes: "Chegou pelo link na bio do Instagram.",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: tenant.id,
        name: "Patrícia Lima",
        phone: "(11) 99801-7720",
        address: "Alameda Santos, 710 - Jardins",
        birthday: "1985-12-05",
        tagsJson: JSON.stringify(["VIP", "Pistache"]),
        notes: "Ama pistache e frutas vermelhas. Costuma retirar pessoalmente.",
      },
    }),
  ]);

  const d0 = addDaysISO(0);
  const d1 = addDaysISO(1);
  const d2 = addDaysISO(2);
  const d3 = addDaysISO(3);
  const d5 = addDaysISO(5);
  const dm4 = addDaysISO(-4);
  const dm15 = addDaysISO(-15);

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cCamila.id,
      code: "#CF-1042",
      status: "pronto",
      deliveryDate: d0,
      deliveryTime: "15:00",
      deliveryType: "entrega",
      address: cCamila.address,
      totalAmount: 218,
      depositPaid: 109,
      notes: 'Escrever "Parabéns Sofia!" em dourado. Suspiros brancos e morangos frescos.',
      source: "painel",
      items: {
        create: [
          {
            productId: pBolo.id,
            itemName: pBolo.name,
            sizeLabel: "2 kg (20 fatias)",
            quantity: 1,
            unitPrice: 200,
            customizationJson: JSON.stringify({
              massa: "Baunilha Amanteigada",
              recheio: "Ninho com Morango Fresco",
              tema: "Jardim delicado com morangos e suspiros",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cPatricia.id,
      code: "#CF-1043",
      status: "producao",
      deliveryDate: d0,
      deliveryTime: "17:30",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 201,
      depositPaid: 100.5,
      notes: "Decorar com pistache triturado nas laterais.",
      source: "whatsapp",
      items: {
        create: [
          {
            productId: pBolo.id,
            itemName: pBolo.name,
            sizeLabel: "1,5 kg (15 fatias)",
            quantity: 1,
            unitPrice: 155,
            customizationJson: JSON.stringify({
              massa: "Pistache",
              recheio: "Creme de Pistache",
              tema: "Minimalista verde sálvia",
            }),
          },
          {
            productId: pCaixa.id,
            itemName: pCaixa.name,
            sizeLabel: "Caixa 12 un.",
            quantity: 1,
            unitPrice: 46,
            customizationJson: JSON.stringify({ tema: "Laço creme" }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cLucas.id,
      code: "#CF-1044",
      status: "confirmado",
      deliveryDate: d1,
      deliveryTime: "10:30",
      deliveryType: "entrega",
      address: cLucas.address,
      totalAmount: 408,
      depositPaid: 204,
      notes: "Aniversariantes do mês. Entregar na recepção aos cuidados de Lucas.",
      source: "painel",
      items: {
        create: [
          {
            productId: pKit.id,
            itemName: pKit.name,
            sizeLabel: "Kit M (até 25 pessoas · Bolo 2,5 kg)",
            quantity: 1,
            unitPrice: 390,
            customizationJson: JSON.stringify({
              massa: "Chocolate 50% Cacau",
              recheio: "Brigadeiro Belga Meio Amargo",
              tema: "Corporativo clean com framboesas",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cFernanda.id,
      code: "#CF-1045",
      status: "orcamento",
      deliveryDate: d2,
      deliveryTime: "14:00",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 295,
      depositPaid: 0,
      notes: "Pedido enviado pelo Catálogo Online. Quer confirmar frutas frescas no topo.",
      source: "catalogo",
      items: {
        create: [
          {
            productId: pBolo.id,
            itemName: pBolo.name,
            sizeLabel: "1,5 kg (15 fatias)",
            quantity: 1,
            unitPrice: 155,
            customizationJson: JSON.stringify({
              massa: "Red Velvet",
              recheio: "Frutas Vermelhas",
              tema: "Rústico com amoras e framboesas",
            }),
          },
          {
            productId: pDocinhos.id,
            itemName: pDocinhos.name,
            sizeLabel: "100 unidades (Cento)",
            quantity: 1,
            unitPrice: 140,
            customizationJson: JSON.stringify({
              tema: "50 Belga + 50 Pistache e Ninho",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cJuliana.id,
      code: "#CF-1046",
      status: "confirmado",
      deliveryDate: d2,
      deliveryTime: "16:00",
      deliveryType: "entrega",
      address: cJuliana.address,
      totalAmount: 293,
      depositPaid: 150,
      notes: "ATENÇÃO: Receita sem lactose para a festa da Helena.",
      source: "whatsapp",
      items: {
        create: [
          {
            productId: pKit.id,
            itemName: pKit.name,
            sizeLabel: "Kit P (até 15 pessoas)",
            quantity: 1,
            unitPrice: 275,
            customizationJson: JSON.stringify({
              massa: "Baunilha Amanteigada",
              recheio: "Doce de Leite com Nozes",
              tema: "Bosque encantado",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cCamila.id,
      code: "#CF-1047",
      status: "orcamento",
      deliveryDate: d3,
      deliveryTime: "11:30",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 125,
      depositPaid: 0,
      notes: "Almoço de domingo em família.",
      source: "catalogo",
      items: {
        create: [
          {
            productId: pBanoffee.id,
            itemName: pBanoffee.name,
            sizeLabel: "Travessa M (1,2 kg)",
            quantity: 1,
            unitPrice: 125,
            customizationJson: JSON.stringify({ tema: "Pouca canela por cima" }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cPatricia.id,
      code: "#CF-1048",
      status: "confirmado",
      deliveryDate: d5,
      deliveryTime: "18:00",
      deliveryType: "retirada",
      address: "Retirada no Ateliê",
      totalAmount: 68,
      depositPaid: 68,
      notes: 'Frase no bento: "Mais um ciclo lindo!"',
      source: "catalogo",
      items: {
        create: [
          {
            productId: pBento.id,
            itemName: pBento.name,
            sizeLabel: "450g (2 a 4 fatias)",
            quantity: 1,
            unitPrice: 68,
            customizationJson: JSON.stringify({
              massa: "Chocolate 50% Cacau",
              recheio: "Maracujá Trufado",
              tema: "Guirlanda delicada de frutinhas vermelhas",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cCamila.id,
      code: "#CF-1039",
      status: "entregue",
      deliveryDate: dm4,
      deliveryTime: "16:00",
      deliveryType: "entrega",
      address: cCamila.address,
      totalAmount: 173,
      depositPaid: 173,
      notes: "Cliente elogiou muito a leveza do recheio!",
      source: "whatsapp",
      items: {
        create: [
          {
            productId: pBolo.id,
            itemName: pBolo.name,
            sizeLabel: "1,5 kg (15 fatias)",
            quantity: 1,
            unitPrice: 155,
            customizationJson: JSON.stringify({
              massa: "Baunilha Amanteigada",
              recheio: "Ninho com Morango Fresco",
              tema: "Floral clássico",
            }),
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      tenantId: tenant.id,
      customerId: cLucas.id,
      code: "#CF-1034",
      status: "entregue",
      deliveryDate: dm15,
      deliveryTime: "11:00",
      deliveryType: "entrega",
      address: cLucas.address,
      totalAmount: 293,
      depositPaid: 293,
      notes: "Evento mensal do escritório.",
      source: "painel",
      items: {
        create: [
          {
            productId: pKit.id,
            itemName: pKit.name,
            sizeLabel: "Kit P (até 15 pessoas)",
            quantity: 1,
            unitPrice: 275,
            customizationJson: JSON.stringify({
              massa: "Chocolate 50% Cacau",
              recheio: "Brigadeiro Belga Meio Amargo",
              tema: "Clean corporativo",
            }),
          },
        ],
      },
    },
  });

  console.log("Seed concluído com sucesso para:", tenant.name, `(/${tenant.slug})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
