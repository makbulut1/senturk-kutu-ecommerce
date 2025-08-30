import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import {
  linkSalesChannelsToApiKeyWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * API Key ayarlarını yapılandırır
 * - "Şentürk Kutu API Key" oluşturur
 * - Publishable tipinde API key oluşturur
 * - Satış kanalına bağlar
 */
export async function setupApiKey({ container }: ExecArgs, user: any, salesChannel: any) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const apiKeyModuleService = container.resolve(Modules.API_KEY);

  logger.info("🔑 API Key oluşturuluyor...");
  
  try {
    // User varsa onun ID'sini kullan, yoksa system kullan
    const [apiKey] = await apiKeyModuleService.createApiKeys([{
      title: "Şentürk Kutu API Key",
      type: "publishable",
      created_by: user ? user.id : "system",
    }]);

    logger.info("✅ API Key oluşturuldu!");
    logger.info(`🔑 API Key ID: ${apiKey.id}`);
    logger.info(`🔑 API Key Title: ${apiKey.title}`);
    logger.info(`🔑 Created by: ${user ? user.email : "system"}`);

    // API Key'i satış kanalına bağla
    logger.info("🔗 API Key'i satış kanalına bağlanıyor...");
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: apiKey.id,
        add: [salesChannel.id],
      },
    });
    
    logger.info("✅ API Key satış kanalına bağlandı!");
    return apiKey;
  } catch (error) {
    logger.error("❌ API Key oluşturma hatası:", error);
    throw error;
  }
}
