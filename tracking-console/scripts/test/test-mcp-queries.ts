// Script de test des queries MCP
import { prisma } from '../prisma/client.js';

async function testQueries() {
  console.log('🔍 Test des queries MCP\n');

  // 1. page.search { "query": "Product" }
  console.log('1️⃣ page.search({ query: "Product" })');
  const pages = await prisma.page.findMany({
    where: {
      OR: [
        { page_name: { contains: 'Product', mode: 'insensitive' } },
        { page_url: { contains: 'Product', mode: 'insensitive' } }
      ]
    },
    include: {
      _count: {
        select: {
          event_on_page: true,
          var_on_page: true,
          page_images: true
        }
      }
    }
  });
  console.log('📄 Résultats:', pages.map(p => ({
    id: p.page_id,
    name: p.page_name,
    url: p.page_url,
    relations: {
      events: p._count.event_on_page,
      variables: p._count.var_on_page,
      images: p._count.page_images
    }
  })));

  // 2. page.getFullConfig pour "Product Detail"
  const productPage = pages.find(p => p.page_name === 'Product Detail');
  if (productPage) {
    console.log('\n2️⃣ page.getFullConfig({ page_id: "' + productPage.page_id + '" })');
    const fullConfig = await prisma.page.findUnique({
      where: { page_id: productPage.page_id },
      include: {
        event_on_page: {
          include: {
            event: true
          }
        },
        var_on_page: {
          include: {
            variable: true
          }
        },
        page_images: true
      }
    });
    console.log('📋 Config complète:', {
      id: fullConfig?.page_id,
      name: fullConfig?.page_name,
      events: fullConfig?.event_on_page.map(e => e.event.event_name),
      variables: fullConfig?.var_on_page.map(v => v.variable.var_name),
      images: fullConfig?.page_images.length
    });
  }

  // 3. event.search { "query": "Cart" }
  console.log('\n3️⃣ event.search({ query: "Cart" })');
  const events = await prisma.event.findMany({
    where: {
      OR: [
        { event_name: { contains: 'Cart', mode: 'insensitive' } },
        { event_description: { contains: 'Cart', mode: 'insensitive' } }
      ]
    },
    include: {
      _count: {
        select: {
          event_on_page: true,
          var_on_event: true,
          event_images: true
        }
      }
    }
  });
  console.log('🎯 Résultats:', events.map(e => ({
    id: e.event_id,
    name: e.event_name,
    relations: {
      pages: e._count.event_on_page,
      variables: e._count.var_on_event,
      images: e._count.event_images
    }
  })));

  // 4. variable.search { "query": "product" }
  console.log('\n4️⃣ variable.search({ query: "product" })');
  const variables = await prisma.variable.findMany({
    where: {
      OR: [
        { var_name: { contains: 'product', mode: 'insensitive' } },
        { var_description: { contains: 'product', mode: 'insensitive' } }
      ]
    },
    include: {
      _count: {
        select: {
          var_on_event: true,
          var_on_page: true
        }
      }
    }
  });
  console.log('🔢 Résultats:', variables.map(v => ({
    id: v.var_id,
    name: v.var_name,
    scope: v.var_scope,
    relations: {
      events: v._count.var_on_event,
      pages: v._count.var_on_page
    }
  })));

  await prisma.$disconnect();
}

testQueries().catch(console.error);
