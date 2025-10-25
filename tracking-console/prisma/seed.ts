// prisma/seeds/seed.ts
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('🚀 Seeding database...');

  // 1) VARIABLES (20)
  const variableData = [
    { var_name: 'user_id',          var_scope: 'global',  var_type: 'string',  var_description: 'Unique user identifier' },
    { var_name: 'session_id',       var_scope: 'global',  var_type: 'string',  var_description: 'Session tracking ID' },
    { var_name: 'device_type',      var_scope: 'global',  var_type: 'string',  var_description: 'desktop/mobile/tablet' },
    { var_name: 'country',          var_scope: 'global',  var_type: 'string',  var_description: 'Geo country code' },
    { var_name: 'language',         var_scope: 'global',  var_type: 'string',  var_description: 'UI language' },
    { var_name: 'referrer',         var_scope: 'global',  var_type: 'string',  var_description: 'Document referrer' },
    { var_name: 'utm_source',       var_scope: 'global',  var_type: 'string',  var_description: 'UTM source' },
    { var_name: 'utm_medium',       var_scope: 'global',  var_type: 'string',  var_description: 'UTM medium' },
    { var_name: 'utm_campaign',     var_scope: 'global',  var_type: 'string',  var_description: 'UTM campaign' },
    { var_name: 'product_id',       var_scope: 'product', var_type: 'string',  var_description: 'ID of viewed product' },
    { var_name: 'product_name',     var_scope: 'product', var_type: 'string',  var_description: 'Name of viewed product' },
    { var_name: 'product_category', var_scope: 'product', var_type: 'string',  var_description: 'Category of product' },
    { var_name: 'product_price',    var_scope: 'product', var_type: 'number',  var_description: 'Price of product' },
    { var_name: 'currency',         var_scope: 'global',  var_type: 'string',  var_description: 'Currency (ISO)' },
    { var_name: 'cart_value',       var_scope: 'checkout',var_type: 'number',  var_description: 'Cart total value' },
    { var_name: 'items_count',      var_scope: 'checkout',var_type: 'number',  var_description: 'Number of items in cart' },
    { var_name: 'payment_method',   var_scope: 'checkout',var_type: 'string',  var_description: 'Payment method type' },
    { var_name: 'shipping_method',  var_scope: 'checkout',var_type: 'string',  var_description: 'Shipping method' },
    { var_name: 'discount_code',    var_scope: 'checkout',var_type: 'string',  var_description: 'Applied discount code' },
    { var_name: 'experiment_variant',var_scope:'global',  var_type: 'string',  var_description: 'AB testing variant' },
  ];
  await prisma.variable.createMany({ data: variableData });
  const variables = await prisma.variable.findMany();
  const varByName = Object.fromEntries(variables.map(v => [v.var_name, v]));

  // 2) PAGES (10)
  const pageHome       = await prisma.page.create({ data: { page_name: 'Home',            page_url: 'https://example.com/' } });
  const pageCategory   = await prisma.page.create({ data: { page_name: 'Category',        page_url: 'https://example.com/c' } });
  const pageProduct    = await prisma.page.create({ data: { page_name: 'Product Detail',  page_url: 'https://example.com/p/sku' } });
  const pageCart       = await prisma.page.create({ data: { page_name: 'Cart',            page_url: 'https://example.com/cart' } });
  const pageCheckout   = await prisma.page.create({ data: { page_name: 'Checkout',        page_url: 'https://example.com/checkout' } });
  const pageConfirm    = await prisma.page.create({ data: { page_name: 'Confirmation',    page_url: 'https://example.com/thank-you' } });
  const pageSearch     = await prisma.page.create({ data: { page_name: 'Search Results',  page_url: 'https://example.com/search' } });
  const pageAccount    = await prisma.page.create({ data: { page_name: 'Account',         page_url: 'https://example.com/account' } });
  const pageLogin      = await prisma.page.create({ data: { page_name: 'Login',           page_url: 'https://example.com/login' } });
  const pageRegister   = await prisma.page.create({ data: { page_name: 'Register',        page_url: 'https://example.com/register' } });

  // 3) EVENTS (10)
  const evViewHome       = await prisma.event.create({ data: { event_name: 'View Home',        event_description: 'User views homepage' } });
  const evViewCategory   = await prisma.event.create({ data: { event_name: 'View Category',    event_description: 'User views a category page' } });
  const evViewProduct    = await prisma.event.create({ data: { event_name: 'View Product',     event_description: 'User views a product' } });
  const evAddToCart      = await prisma.event.create({ data: { event_name: 'Add to Cart',      event_description: 'User adds product to cart' } });
  const evRemoveFromCart = await prisma.event.create({ data: { event_name: 'Remove from Cart', event_description: 'User removes product from cart' } });
  const evBeginCheckout  = await prisma.event.create({ data: { event_name: 'Begin Checkout',   event_description: 'User starts checkout' } });
  const evAddShipping    = await prisma.event.create({ data: { event_name: 'Add Shipping Info',event_description: 'User adds shipping details' } });
  const evAddPayment     = await prisma.event.create({ data: { event_name: 'Add Payment Info', event_description: 'User adds payment details' } });
  const evPurchase       = await prisma.event.create({ data: { event_name: 'Purchase',         event_description: 'User completes order' } });
  const evSearch         = await prisma.event.create({ data: { event_name: 'Search',           event_description: 'User searches products' } });

  // 4) IMAGES (4) + liens avec pages/events
  const imgHome    = await prisma.image.create({ data: { img_url: 'https://cdn.example.com/img/home.png' } });
  const imgProduct = await prisma.image.create({ data: { img_url: 'https://cdn.example.com/img/product.png' } });
  const imgCart    = await prisma.image.create({ data: { img_url: 'https://cdn.example.com/img/cart.png' } });
  const imgThanks  = await prisma.image.create({ data: { img_url: 'https://cdn.example.com/img/thanks.png' } });

  await prisma.page.update({ where: { page_id: pageHome.page_id },     data: { page_images: { connect: [{ img_id: imgHome.img_id }] } } });
  await prisma.page.update({ where: { page_id: pageProduct.page_id },  data: { page_images: { connect: [{ img_id: imgProduct.img_id }] } } });
  await prisma.page.update({ where: { page_id: pageCart.page_id },     data: { page_images: { connect: [{ img_id: imgCart.img_id }] } } });
  await prisma.page.update({ where: { page_id: pageConfirm.page_id },  data: { page_images: { connect: [{ img_id: imgThanks.img_id }] } } });

  await prisma.event.update({ where: { event_id: evViewHome.event_id },      data: { event_images: { connect: [{ img_id: imgHome.img_id }] } } });
  await prisma.event.update({ where: { event_id: evViewProduct.event_id },   data: { event_images: { connect: [{ img_id: imgProduct.img_id }] } } });
  await prisma.event.update({ where: { event_id: evAddToCart.event_id },     data: { event_images: { connect: [{ img_id: imgCart.img_id }] } } });
  await prisma.event.update({ where: { event_id: evPurchase.event_id },      data: { event_images: { connect: [{ img_id: imgThanks.img_id }] } } });

  // 5) PIVOTS EVENT <-> PAGE
  await prisma.eventOnPage.createMany({
    data: [
      { event_on_page_eventId: evViewHome.event_id,       event_on_page_pageId: pageHome.page_id },
      { event_on_page_eventId: evViewCategory.event_id,   event_on_page_pageId: pageCategory.page_id },
      { event_on_page_eventId: evViewProduct.event_id,    event_on_page_pageId: pageProduct.page_id },
      { event_on_page_eventId: evAddToCart.event_id,      event_on_page_pageId: pageProduct.page_id },
      { event_on_page_eventId: evRemoveFromCart.event_id, event_on_page_pageId: pageCart.page_id },
      { event_on_page_eventId: evBeginCheckout.event_id,  event_on_page_pageId: pageCheckout.page_id },
      { event_on_page_eventId: evAddShipping.event_id,    event_on_page_pageId: pageCheckout.page_id },
      { event_on_page_eventId: evAddPayment.event_id,     event_on_page_pageId: pageCheckout.page_id },
      { event_on_page_eventId: evPurchase.event_id,       event_on_page_pageId: pageConfirm.page_id },
      { event_on_page_eventId: evSearch.event_id,         event_on_page_pageId: pageSearch.page_id },
    ]
  });

  // 6) PIVOTS VARIABLE <-> PAGE (quelques exemples pertinents)
  await prisma.variableOnPage.createMany({
    data: [
      // Home
      { var_on_page_variableId: varByName['user_id'].var_id,         var_on_page_pageId: pageHome.page_id },
      { var_on_page_variableId: varByName['session_id'].var_id,      var_on_page_pageId: pageHome.page_id },
      // Product
      { var_on_page_variableId: varByName['product_id'].var_id,      var_on_page_pageId: pageProduct.page_id },
      { var_on_page_variableId: varByName['product_price'].var_id,   var_on_page_pageId: pageProduct.page_id },
      { var_on_page_variableId: varByName['currency'].var_id,        var_on_page_pageId: pageProduct.page_id },
      // Cart
      { var_on_page_variableId: varByName['items_count'].var_id,     var_on_page_pageId: pageCart.page_id },
      { var_on_page_variableId: varByName['cart_value'].var_id,      var_on_page_pageId: pageCart.page_id },
      // Checkout
      { var_on_page_variableId: varByName['payment_method'].var_id,  var_on_page_pageId: pageCheckout.page_id },
      { var_on_page_variableId: varByName['shipping_method'].var_id, var_on_page_pageId: pageCheckout.page_id },
      { var_on_page_variableId: varByName['discount_code'].var_id,   var_on_page_pageId: pageCheckout.page_id },
    ]
  });

  // 7) PIVOTS VARIABLE <-> EVENT (exemples pertinents)
  await prisma.variableOnEvent.createMany({
    data: [
      // View Product
      { var_on_event_variableId: varByName['product_id'].var_id,      var_on_event_eventId: evViewProduct.event_id },
      { var_on_event_variableId: varByName['product_price'].var_id,   var_on_event_eventId: evViewProduct.event_id },
      // Add to Cart
      { var_on_event_variableId: varByName['product_id'].var_id,      var_on_event_eventId: evAddToCart.event_id },
      { var_on_event_variableId: varByName['product_price'].var_id,   var_on_event_eventId: evAddToCart.event_id },
      { var_on_event_variableId: varByName['currency'].var_id,        var_on_event_eventId: evAddToCart.event_id },
      // Begin Checkout
      { var_on_event_variableId: varByName['cart_value'].var_id,      var_on_event_eventId: evBeginCheckout.event_id },
      { var_on_event_variableId: varByName['items_count'].var_id,     var_on_event_eventId: evBeginCheckout.event_id },
      // Purchase
      { var_on_event_variableId: varByName['cart_value'].var_id,      var_on_event_eventId: evPurchase.event_id },
      { var_on_event_variableId: varByName['currency'].var_id,        var_on_event_eventId: evPurchase.event_id },
      { var_on_event_variableId: varByName['user_id'].var_id,         var_on_event_eventId: evPurchase.event_id },
      // Search
      { var_on_event_variableId: varByName['language'].var_id,        var_on_event_eventId: evSearch.event_id },
      { var_on_event_variableId: varByName['country'].var_id,         var_on_event_eventId: evSearch.event_id },
    ]
  });

  console.log('✅ Seed done.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
