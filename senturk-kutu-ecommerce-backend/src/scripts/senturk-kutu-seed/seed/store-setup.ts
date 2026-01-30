import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import {
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Store ayarlarını yapılandırır
 * - Store adını "Şentürk Kutu E-Ticaret" olarak günceller
 * - TRY ve EUR para birimlerini destekler
 */
export async function setupStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info("🏪 Store verileri güncelleniyor...");
  
  try {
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
    return store;
  } catch (error) {
    logger.error("❌ Store güncelleme hatası:", error);
    throw error;
  }
}
