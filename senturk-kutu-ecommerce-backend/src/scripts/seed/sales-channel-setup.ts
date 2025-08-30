import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import {
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Satış kanalı ayarlarını yapılandırır
 * - "Şentürk Kutu Satış Kanalı" oluşturur
 * - Store'u satış kanalına bağlar
 */
export async function setupSalesChannel({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info("📢 Satış kanalı ayarları yapılandırılıyor...");

  try {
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
    const [store] = await storeModuleService.listStores();
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          default_sales_channel_id: defaultSalesChannel[0].id,
        },
      },
    });

    logger.info("✅ Store satış kanalına bağlandı!");
    return defaultSalesChannel[0];
  } catch (error) {
    logger.error("❌ Satış kanalı ayarlama hatası:", error);
    throw error;
  }
}
