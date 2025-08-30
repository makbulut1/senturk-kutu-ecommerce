import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

export async function setupProduct({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const productModuleService = container.resolve(Modules.PRODUCT);
  const regionModuleService = container.resolve(Modules.REGION);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);

  try {
    // Türkiye region'ını al
    const [turkeyRegion] = await regionModuleService.listRegions({ name: "Türkiye" });
    
    // Satış kanalını al
    const [salesChannel] = await salesChannelModuleService.listSalesChannels({
      name: "Şentürk Kutu Satış Kanalı",
    });

    if (!turkeyRegion) {
      logger.error("❌ Türkiye region'ı bulunamadı! Önce region setup'ını çalıştırın.");
      return;
    }

    if (!salesChannel) {
      logger.error("❌ Satış kanalı bulunamadı! Önce sales channel setup'ını çalıştırın.");
      return;
    }

    // ========================================
    // 1. PRODUCT CATEGORIES OLUŞTUR
    // ========================================
    logger.info("📁 Product kategorileri oluşturuluyor...");

    const categories = [
      {
        name: "Karton Kutular",
        handle: "karton-kutular",
        description: "Çeşitli boyutlarda karton kutular - kargo, taşıma ve saklama için ideal",
        is_active: true,
        is_internal: false,
      },
      {
        name: "Mukavva Kutular", 
        handle: "mukavva-kutular",
        description: "Dayanıklı mukavva kutular - ağır yükler için güçlendirilmiş",
        is_active: true,
        is_internal: false,
      },
      {
        name: "Kutu Aksesuarları",
        handle: "kutu-aksesuarlari", 
        description: "Kutu bantları, dolgu malzemeleri ve ambalaj aksesuarları",
        is_active: true,
        is_internal: false,
      },
    ];

    const createdCategories = [];
    for (const categoryData of categories) {
      try {
        // Kategori zaten var mı kontrol et
        const [existingCategory] = await productModuleService.listProductCategories({
          handle: categoryData.handle,
        });

        if (!existingCategory) {
          const [newCategory] = await productModuleService.createProductCategories([categoryData]);
          createdCategories.push(newCategory);
          logger.info(`✅ Kategori oluşturuldu: ${categoryData.name}`);
        } else {
          createdCategories.push(existingCategory);
          logger.info(`✅ Kategori zaten mevcut: ${categoryData.name}`);
        }
      } catch (error) {
        logger.error(`❌ Kategori oluşturma hatası (${categoryData.name}):`, error);
      }
    }

    // ========================================
    // 2. SAMPLE PRODUCTS OLUŞTUR
    // ========================================
    logger.info("📦 Sample ürünler oluşturuluyor...");

    // Karton Kutular kategorisi için ürünler
    const kartonKutularCategory = createdCategories.find(c => c.handle === "karton-kutular");
    if (kartonKutularCategory) {
      const kartonProducts = [
        {
          title: "Karton Kutu 25x15x15 cm",
          handle: "karton-kutu-25x15x15",
          description: "Orta boy karton kutu - kargo ve saklama için ideal. E-ticaret paketleri için mükemmel.",
          is_giftcard: false,
          status: "published",
          material: "Karton",
          dimensions: "25x15x15 cm",
          weight: 150, // gram
        },
        {
          title: "Karton Kutu 30x20x20 cm",
          handle: "karton-kutu-30x20x20",
          description: "Büyük boy karton kutu - volümlü ürünler için ideal boyut.",
          is_giftcard: false,
          status: "published", 
          material: "Karton",
          dimensions: "30x20x20 cm",
          weight: 200, // gram
        },
        {
          title: "Karton Kutu 20x10x10 cm",
          handle: "karton-kutu-20x10x10",
          description: "Küçük boy karton kutu - aksesuar ve küçük ürünler için.",
          is_giftcard: false,
          status: "published",
          material: "Karton", 
          dimensions: "20x10x10 cm",
          weight: 100, // gram
        },
      ];

      for (const productData of kartonProducts) {
        try {
          // Ürün zaten var mı kontrol et
          const [existingProduct] = await productModuleService.listProducts({
            handle: productData.handle,
          });

          if (!existingProduct) {
            const [newProduct] = await productModuleService.createProducts([{
              ...productData,
              categories: [{ id: kartonKutularCategory.id }],
            }]);

            // Variants oluştur
            await productModuleService.createProductVariants([{
              product_id: newProduct.id,
              title: "Standart",
              sku: `${productData.handle}-std`,
              manage_inventory: true,
              allow_backorder: false,
              prices: [
                {
                  currency_code: "try",
                  amount: productData.handle.includes("25x15x15") ? 1500 : // 15₺
                         productData.handle.includes("30x20x20") ? 2500 : // 25₺ 
                         1000, // 10₺ for small box
                },
              ],
            }]);

            logger.info(`✅ Ürün oluşturuldu: ${productData.title}`);
          } else {
            logger.info(`✅ Ürün zaten mevcut: ${productData.title}`);
          }
        } catch (error) {
          logger.error(`❌ Ürün oluşturma hatası (${productData.title}):`, error);
        }
      }
    }

    // Mukavva Kutular kategorisi için ürünler
    const mukavvaKutularCategory = createdCategories.find(c => c.handle === "mukavva-kutular");
    if (mukavvaKutularCategory) {
      const mukavvaProducts = [
        {
          title: "Mukavva Kutu 40x30x25 cm - Ağır Yük",
          handle: "mukavva-kutu-40x30x25",
          description: "Ağır yükler için güçlendirilmiş mukavva kutu. Elektronik ve kırılabilir ürünler için ideal.",
          is_giftcard: false,
          status: "published",
          material: "Mukavva",
          dimensions: "40x30x25 cm", 
          weight: 400, // gram
        },
        {
          title: "Mukavva Kutu 35x25x20 cm",
          handle: "mukavva-kutu-35x25x20",
          description: "Orta büyüklükte mukavva kutu - güvenli taşıma için dayanıklı yapı.",
          is_giftcard: false,
          status: "published",
          material: "Mukavva",
          dimensions: "35x25x20 cm",
          weight: 300, // gram
        },
      ];

      for (const productData of mukavvaProducts) {
        try {
          const [existingProduct] = await productModuleService.listProducts({
            handle: productData.handle,
          });

          if (!existingProduct) {
            const [newProduct] = await productModuleService.createProducts([{
              ...productData,
              categories: [{ id: mukavvaKutularCategory.id }],
            }]);

            // Variants oluştur
            await productModuleService.createProductVariants([{
              product_id: newProduct.id,
              title: "Standart",
              sku: `${productData.handle}-std`,
              manage_inventory: true,
              allow_backorder: false,
              prices: [
                {
                  currency_code: "try",
                  amount: productData.handle.includes("40x30x25") ? 4500 : // 45₺
                         3500, // 35₺ for medium box
                },
              ],
            }]);

            logger.info(`✅ Ürün oluşturuldu: ${productData.title}`);
          } else {
            logger.info(`✅ Ürün zaten mevcut: ${productData.title}`);
          }
        } catch (error) {
          logger.error(`❌ Ürün oluşturma hatası (${productData.title}):`, error);
        }
      }
    }

    // Kutu Aksesuarları kategorisi için ürünler
    const aksesuarlarCategory = createdCategories.find(c => c.handle === "kutu-aksesuarlari");
    if (aksesuarlarCategory) {
      const aksesuarProducts = [
        {
          title: "Şeffaf Ambalaj Bandı 48mm",
          handle: "seffaf-ambalaj-bandi-48mm",
          description: "Yüksek kaliteli şeffaf ambalaj bandı. 48mm genişlik, 66m uzunluk.",
          is_giftcard: false,
          status: "published",
          material: "Plastik",
          dimensions: "48mm x 66m",
          weight: 200, // gram
        },
        {
          title: "Hava Kabarcıklı Naylon (Bubble Wrap)",
          handle: "hava-kabarcikli-naylon",
          description: "Kırılabilir ürünler için koruyucu hava kabarcıklı naylon. 50cm genişlik.",
          is_giftcard: false,
          status: "published",
          material: "Plastik",
          dimensions: "50cm x 10m",
          weight: 300, // gram
        },
        {
          title: "Dolgu Kağıdı - Beyaz",
          handle: "dolgu-kagidi-beyaz",
          description: "Ürünleri korumak için yumuşak dolgu kağıdı. Çevre dostu geri dönüştürülmüş malzeme.",
          is_giftcard: false,
          status: "published",
          material: "Kağıt",
          dimensions: "Yaprak",
          weight: 100, // gram per sheet
        },
      ];

      for (const productData of aksesuarProducts) {
        try {
          const [existingProduct] = await productModuleService.listProducts({
            handle: productData.handle,
          });

          if (!existingProduct) {
            const [newProduct] = await productModuleService.createProducts([{
              ...productData,
              categories: [{ id: aksesuarlarCategory.id }],
            }]);

            // Variants oluştur
            await productModuleService.createProductVariants([{
              product_id: newProduct.id,
              title: "Standart",
              sku: `${productData.handle}-std`,
              manage_inventory: true,
              allow_backorder: false,
              prices: [
                {
                  currency_code: "try",
                  amount: productData.handle.includes("bandi") ? 850 : // 8.5₺
                         productData.handle.includes("naylon") ? 2500 : // 25₺
                         500, // 5₺ for dolgu kağıdı
                },
              ],
            }]);

            logger.info(`✅ Ürün oluşturuldu: ${productData.title}`);
          } else {
            logger.info(`✅ Ürün zaten mevcut: ${productData.title}`);
          }
        } catch (error) {
          logger.error(`❌ Ürün oluşturma hatası (${productData.title}):`, error);
        }
      }
    }

    // ========================================
    // 3. ÖZET RAPOR
    // ========================================
    logger.info("\n📊 Ürün kurulumu tamamlandı!");
    
    const [, totalProducts] = await productModuleService.listAndCountProducts();
    const [, totalCategories] = await productModuleService.listAndCountProductCategories();
    
    logger.info(`📦 Toplam ürün sayısı: ${totalProducts}`);
    logger.info(`📁 Toplam kategori sayısı: ${totalCategories}`);
    logger.info("💡 Admin panelden ürünleri görüntüleyebilir ve düzenleyebilirsiniz!");
    logger.info("💡 Ürün resimleri admin panelden yüklenebilir!");

    return {
      categories: createdCategories,
      totalProducts,
      totalCategories,
    };

  } catch (error) {
    logger.error("❌ Product setup hatası:", error);
    throw error;
  }
}