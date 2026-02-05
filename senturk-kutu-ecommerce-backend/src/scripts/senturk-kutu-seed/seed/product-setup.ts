import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils';
import {
  createInventoryItemsWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
} from '@medusajs/medusa/core-flows';

export async function setupProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);
  const regionModuleService = container.resolve(Modules.REGION);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const storeModuleService = container.resolve(Modules.STORE);

  try {
    // 1. GET REQUIRED BASICS (Region, Sales Channel, Store)
    const [turkeyRegion] = await regionModuleService.listRegions({ name: 'Türkiye' });
    const [salesChannel] = await salesChannelModuleService.listSalesChannels({
      name: 'Şentürk Kutu Satış Kanalı',
    });
    const [store] = await storeModuleService.listStores();

    if (!turkeyRegion || !salesChannel || !store) {
      logger.error('❌ Basic settings (Region/Sales Channel/Store) are missing!');
      return;
    }

    // 2. STOCK LOCATION (WAREHOUSE) CHECK
    logger.info('🏢 Checking warehouse...');
    const stockLocationModuleService = container.resolve(Modules.STOCK_LOCATION);
    const [stockLocation] = await stockLocationModuleService.listStockLocations({
      name: 'Şentürk Kutu Depo',
    });

    if (!stockLocation) {
      throw new Error("❌ 'Şentürk Kutu Depo' not found! Logistics settings must be run first.");
    }

    // 3. SHIPPING PROFILE
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
      type: 'default',
    });
    const shippingProfile = shippingProfiles[0];
    if (!shippingProfile) {
      throw new Error('❌ Shipping Profile not found!');
    }

    // 4. CATEGORIES
    logger.info('📁 Creating categories...');
    const categoryData = [
      { name: 'Karton Kutular', handle: 'karton-kutular' },
      { name: 'Mukavva Kutular', handle: 'mukavva-kutular' },
      { name: 'Kutu Aksesuarları', handle: 'kutu-aksesuarlari' },
    ];

    const createdCategories: any[] = []; // eslint-disable-line @typescript-eslint/no-explicit-any
    for (const cat of categoryData) {
      const [existing] = await productModuleService.listProductCategories({ handle: cat.handle });
      if (!existing) {
        const [newCat] = await productModuleService.createProductCategories([cat]);
        createdCategories.push(newCat);
      } else {
        createdCategories.push(existing);
      }
    }

    // 5. PRODUCTS
    logger.info('📦 Creating products...');
    const productsToCreate = [
      {
        title: 'Karton Kutu 25x15x15 cm',
        handle: 'karton-kutu-25x15x15',
        description: 'Medium cardboard box - ideal for shipping and storage.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'karton-kutular',
        price: 1500,
      },
      {
        title: 'Karton Kutu 30x20x20 cm',
        handle: 'karton-kutu-30x20x20',
        description: 'Large cardboard box - ideal size for bulky items.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'karton-kutular',
        price: 2500,
      },
      {
        title: 'Karton Kutu 40x40x40 cm',
        handle: 'karton-kutu-40x40x40',
        description: 'Extra large cardboard box - for moving and large items.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'karton-kutular',
        price: 4000,
      },
      {
        title: 'Mukavva Kutu 40x30x25 cm',
        handle: 'mukavva-kutu-40x30x25',
        description: 'Reinforced corrugated cardboard box for heavy loads.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'mukavva-kutular',
        price: 4500,
      },
      {
        title: 'E-Commerce Box - L Size',
        handle: 'e-ticaret-kutusu-l',
        description: 'Stylish box with locking mechanism for e-commerce shipments.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'mukavva-kutular',
        price: 3500,
      },
      {
        title: 'Packing Tape - 45mm x 100m',
        handle: 'koli-bandi-45x100',
        description: 'Strong adhesive transparent packing tape.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'kutu-aksesuarlari',
        price: 500,
      },
      {
        title: 'Bubble Wrap 100cm x 50m',
        handle: 'balonlu-naylon-100x50',
        description: 'High-quality bubble wrap for protection of fragile products.',
        thumbnail:
          'https://images.unsplash.com/photo-1533035353720-f1c6a75cd8ab?auto=format&fit=crop&q=80',
        category_handle: 'kutu-aksesuarlari',
        price: 12000,
      },
      {
        title: 'Edge Guard 1m',
        handle: 'kosebent-koruyucu-1m',
        description: 'Hard cardboard edge protector for pallets and boxes.',
        thumbnail:
          'https://placehold.co/1000x1000/F4F4F4/1A1A1A.png?text=Senturk+Kutu',
        category_handle: 'kutu-aksesuarlari',
        price: 300,
      },
    ];

    for (const p of productsToCreate) {
      const [existing] = await productModuleService.listProducts({ handle: p.handle });
      if (!existing) {
        const category = createdCategories.find((c) => c.handle === p.category_handle);

        const { result: products } = await createProductsWorkflow(container).run({
          input: {
            products: [
              {
                ...p,
                status: ProductStatus.PUBLISHED,
                shipping_profile_id: shippingProfile.id,
                category_ids: category ? [category.id] : [],
                sales_channels: [{ id: salesChannel.id }],
                options: [{ title: 'Size', values: ['Standard'] }],
                variants: [
                  {
                    title: 'Standard Variant',
                    sku: `${p.handle}-std`,
                    options: { Size: 'Standard' },
                    prices: [{ currency_code: 'try', amount: p.price }],
                  },
                ],
              },
            ],
          },
        });

        const newProduct = products[0];
        const variant = newProduct.variants[0];

        // 6. INVENTORY AND STOCK LEVEL
        const inventoryModuleService = container.resolve(Modules.INVENTORY);
        let [inventoryItem] = await inventoryModuleService.listInventoryItems({
          sku: variant.sku as string,
        });

        if (!inventoryItem) {
          const { result: inventoryItems } = await createInventoryItemsWorkflow(container).run({
            input: {
              items: [
                {
                  sku: variant.sku,
                  description: `${p.title} Stock Record`,
                  requires_shipping: true,
                },
              ],
            },
          });
          inventoryItem = inventoryItems[0];
        }

        const remoteLink = container.resolve('remoteLink');
        await remoteLink.create({
          [Modules.PRODUCT]: { variant_id: variant.id },
          [Modules.INVENTORY]: { inventory_item_id: inventoryItem.id },
        });

        // Add Stock Level if none exists
        const [existingLevel] = await inventoryModuleService.listInventoryLevels({
          inventory_item_id: inventoryItem.id,
          location_id: stockLocation.id,
        });

        if (!existingLevel) {
          await createInventoryLevelsWorkflow(container).run({
            input: {
              inventory_levels: [
                {
                  inventory_item_id: inventoryItem.id,
                  location_id: stockLocation.id,
                  stocked_quantity: 100,
                },
              ],
            },
          });
        }

        logger.info(`✅ Product and 100 units of stock created: ${p.title}`);
      } else {
        // Update thumbnail for existing products
        await (productModuleService as any).updateProducts(
          { id: existing.id },
          { thumbnail: p.thumbnail }
        );
        logger.info(`✅ Updated thumbnail for: ${p.title}`);
      }
    }

    logger.info('🎉 Product and Shipping setup completed successfully!');
  } catch (error) {
    logger.error('❌ Product setup error:', error);
    throw error;
  }
}
