import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils";
import {
  createInventoryItemsWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows";

export async function setupProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);
  const regionModuleService = container.resolve(Modules.REGION);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const storeModuleService = container.resolve(Modules.STORE);

  try {
    // 1. GEREKLİ TEMELLERİ AL (Region, Sales Channel, Store)
    const [turkeyRegion] = await regionModuleService.listRegions({ name: "Türkiye" });
    const [salesChannel] = await salesChannelModuleService.listSalesChannels({
      name: "Şentürk Kutu Satış Kanalı",
    });
    const [store] = await storeModuleService.listStores();

    if (!turkeyRegion || !salesChannel || !store) {
      logger.error("❌ Temel ayarlar (Region/Sales Channel/Store) eksik!");
      return;
    }

    // 2. STOCK LOCATION (DEPO) KONTROLÜ
    logger.info("🏢 Depo kontrol ediliyor...");
    const stockLocationModuleService = container.resolve(Modules.STOCK_LOCATION);
    const [stockLocation] = await stockLocationModuleService.listStockLocations({
      name: "Şentürk Kutu Depo",
    });

    if (!stockLocation) {
      throw new Error("❌ 'Şentürk Kutu Depo' bulunamadı! Lojistik ayarları önce çalıştırılmalıdır.");
    }

    // 3. SHIPPING PROFILE
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({ type: "default" });
    const shippingProfile = shippingProfiles[0];
    if (!shippingProfile) {
      throw new Error("❌ Shipping Profile bulunamadı!");
    }

    // 4. KATEGORİLER
    logger.info("📁 Kategoriler oluşturuluyor...");
    const categoryData = [
      { name: "Karton Kutular", handle: "karton-kutular" },
      { name: "Mukavva Kutular", handle: "mukavva-kutular" },
      { name: "Kutu Aksesuarları", handle: "kutu-aksesuarlari" },
    ];

    const createdCategories: any[] = [];
    for (const cat of categoryData) {
      const [existing] = await productModuleService.listProductCategories({ handle: cat.handle });
      if (!existing) {
        const [newCat] = await productModuleService.createProductCategories([cat]);
        createdCategories.push(newCat);
      } else {
        createdCategories.push(existing);
      }
    }

    // 5. ÜRÜNLER
    logger.info("📦 Ürünler oluşturuluyor...");
    const productsToCreate = [
      {
        title: "Karton Kutu 25x15x15 cm",
        handle: "karton-kutu-25x15x15",
        description: "Orta boy karton kutu - kargo ve saklama için ideal.",
        thumbnail: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1000&auto=format&fit=crop",
        category_handle: "karton-kutular",
        price: 1500,
      },
      {
        title: "Karton Kutu 30x20x20 cm",
        handle: "karton-kutu-30x20x20",
        description: "Büyük boy karton kutu - volümlü ürünler için ideal boyut.",
        thumbnail: "https://images.unsplash.com/photo-1595079676339-1534802ad6cf?q=80&w=1000&auto=format&fit=crop",
        category_handle: "karton-kutular",
        price: 2500,
      },
      {
        title: "Karton Kutu 40x40x40 cm",
        handle: "karton-kutu-40x40x40",
        description: "Ekstra büyük karton kutu - ev taşıma ve büyük eşyalar için.",
        thumbnail: "https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?q=80&w=1000&auto=format&fit=crop",
        category_handle: "karton-kutular",
        price: 4000,
      },
      {
        title: "Mukavva Kutu 40x30x25 cm",
        handle: "mukavva-kutu-40x30x25",
        description: "Ağır yükler için güçlendirilmiş mukavva kutu.",
        thumbnail: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=1000&auto=format&fit=crop",
        category_handle: "mukavva-kutular",
        price: 4500,
      },
      {
        title: "E-Ticaret Kutusu - L Boy",
        handle: "e-ticaret-kutusu-l",
        description: "E-ticaret gönderileri için kilitli mekanizmalı şık kutu.",
        thumbnail: "https://images.unsplash.com/photo-1589927986089-35812388d1f4?q=80&w=1000&auto=format&fit=crop",
        category_handle: "mukavva-kutular",
        price: 3500,
      },
      {
        title: "Koli Bandı - 45mm x 100m",
        handle: "koli-bandi-45x100",
        description: "Güçlü yapışkanlı şeffaf koli bandı.",
        thumbnail: "https://images.unsplash.com/photo-1603911327132-17552aa5944d?q=80&w=1000&auto=format&fit=crop",
        category_handle: "kutu-aksesuarlari",
        price: 500,
      },
      {
        title: "Balonlu Naylon 100cm x 50m",
        handle: "balonlu-naylon-100x50",
        description: "Hassas ürünlerin korunması için yüksek kaliteli patpat.",
        thumbnail: "https://images.unsplash.com/photo-1595079676339-1534802ad6cf?q=80&w=1000&auto=format&fit=crop",
        category_handle: "kutu-aksesuarlari",
        price: 12000,
      },
      {
        title: "Köşebent Koruyucu 1m",
        handle: "kosebent-koruyucu-1m",
        description: "Palet ve kutuların köşelerini korumak için sert karton köşebent.",
        thumbnail: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=1000&auto=format&fit=crop",
        category_handle: "kutu-aksesuarlari",
        price: 300,
      },
    ];

    for (const p of productsToCreate) {
      const [existing] = await productModuleService.listProducts({ handle: p.handle });
      if (!existing) {
        const category = createdCategories.find(c => c.handle === p.category_handle);

        const { result: products } = await createProductsWorkflow(container).run({
          input: {
            products: [{
              ...p,
              status: ProductStatus.PUBLISHED,
              shipping_profile_id: shippingProfile.id,
              category_ids: category ? [category.id] : [],
              sales_channels: [{ id: salesChannel.id }],
              options: [{ title: "Boyut", values: ["Standart"] }],
              variants: [{
                title: "Standart Variant",
                sku: `${p.handle}-std`,
                options: { "Boyut": "Standart" },
                prices: [{ currency_code: "try", amount: p.price }],
              }]
            }]
          }
        });

        const newProduct = products[0];
        const variant = newProduct.variants[0];

        // 6. ENVANTER VE STOK SEVİYESİ
        const inventoryModuleService = container.resolve(Modules.INVENTORY);
        let [inventoryItem] = await inventoryModuleService.listInventoryItems({ sku: variant.sku as string });

        if (!inventoryItem) {
          const { result: inventoryItems } = await createInventoryItemsWorkflow(container).run({
            input: {
              items: [{
                sku: variant.sku,
                description: `${p.title} Stok Kaydı`,
                requires_shipping: true,
              }]
            }
          });
          inventoryItem = inventoryItems[0];
        }

        const remoteLink = container.resolve("remoteLink");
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
              inventory_levels: [{
                inventory_item_id: inventoryItem.id,
                location_id: stockLocation.id,
                stocked_quantity: 100,
              }]
            }
          });
        }

        logger.info(`✅ Ürün ve 100 adet stok oluşturuldu: ${p.title}`);
      }
    }

    logger.info("🎉 Ürün ve Kargo kurulumu başarıyla tamamlandı!");

  } catch (error) {
    logger.error("❌ Product setup hatası:", error);
    throw error;
  }
}