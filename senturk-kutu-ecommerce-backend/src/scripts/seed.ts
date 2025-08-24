import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import {
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

export default async function seedSenturkKutuData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info("🔄 Şentürk Kutu kapsamlı seed başlatılıyor...");

  try {
    // Store ayarları
    logger.info("🏪 Store verileri güncelleniyor...");
    const [store] = await storeModuleService.listStores();
    
    // Store adını Şentürk Kutu olarak değiştir
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          name: "Şentürk Kutu E-Ticaret",
          supported_currencies: [
            {
              currency_code: "try",
              is_default: true,
            },
            {
              currency_code: "eur",
            },
          ],
        },
      },
    });

    logger.info("✅ Store adı 'Şentürk Kutu E-Ticaret' olarak güncellendi!");

    // Satış kanalı kontrolü
    let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
      name: "Şentürk Kutu Satış Kanalı",
    });

    if (!defaultSalesChannel.length) {
      logger.info("📢 Şentürk Kutu satış kanalı oluşturuluyor...");
      defaultSalesChannel = await salesChannelModuleService.createSalesChannels([
        {
          name: "Şentürk Kutu Satış Kanalı",
          description: "Şentürk Kutu resmi satış kanalı",
        },
      ]);
      logger.info("✅ Şentürk Kutu satış kanalı oluşturuldu!");
    } else {
      logger.info("✅ Şentürk Kutu satış kanalı zaten mevcut!");
    }

    // Store'u satış kanalına bağla
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          default_sales_channel_id: defaultSalesChannel[0].id,
        },
      },
    });

    logger.info("✅ Şentürk Kutu kapsamlı verileri hazır!");
    logger.info("🏪 Store Adı: Şentürk Kutu E-Ticaret");
    logger.info("🏪 Store ID:", store.id);
    logger.info("📢 Satış Kanalı:", defaultSalesChannel[0] ? defaultSalesChannel[0].name : "Bulunamadı");
    logger.info("🌍 Bölge: Mevcut bölge kullanılıyor (TR zaten atanmış)");
    logger.info("💰 KDV Oranı: %18 (varsayılan)");
    
    logger.info("💡 Şimdi admin panelden manuel olarak ürün ekleyebilirsiniz!");
    logger.info("💡 Kategoriler: Karton Kutular, Mukavva Kutular, Kutu Aksesuarları");
    logger.info("💡 Örnek ürün: Karton Kutu 25x15x15 cm (15₺ - 23₺)");
    logger.info("💡 Store adı artık 'Şentürk Kutu E-Ticaret' olarak görünecek!");
    logger.info("💡 Admin panelde Settings > General'dan store bilgilerini görebilirsiniz!");
    
  } catch (error) {
    logger.error("❌ Seed hatası:", error);
    logger.info("💡 Hata oluştu ama temel sistem çalışıyor olabilir");
  }
}
