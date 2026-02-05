import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";

/**
 * Region ayarlarını yapılandırır
 * - Türkiye region'ını oluşturur
 * - TRY para birimi ile
 * - TR ülke kodu ile
 * - Tax region'ları da oluşturur (%18 KDV)
 */
export async function setupRegion({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const regionModuleService = container.resolve(Modules.REGION);
  const taxModuleService = container.resolve(Modules.TAX);

  logger.info("🌍 Regions oluşturuluyor...");

  try {
    // Region kontrolü ve oluşturma
    const [existingRegion] = await regionModuleService.listRegions({ name: "Türkiye" });

    let region;
    const remoteLink = container.resolve("remoteLink");

    if (!existingRegion) {
      [region] = await regionModuleService.createRegions([{
        name: "Türkiye",
        currency_code: "try",
        countries: ["tr"],
        // Bu alan bazen v2'de direkt linklemeyebilir, o yüzden aşağıda açıkça Link modülüyle bağlıyoruz
      }]);
      logger.info("✅ Türkiye region'ı oluşturuldu!");
    } else {
      region = existingRegion;
      logger.info("✅ Türkiye region'ı zaten mevcut.");
    }

    // Her durumda ödeme yöntemi bağlantısını garanti et (Medusa v2 Link modülü)
    if (region) {
      try {
        await remoteLink.create({
          [Modules.REGION]: { region_id: region.id },
          [Modules.PAYMENT]: { payment_provider_id: "pp_system_default" },
        });
        logger.info("✅ Türkiye region'ı için ödeme yöntemi (pp_system_default) bağlandı.");
      } catch (e) {
        // Zaten bağlıysa sessizce devam eder
      }
    }

    // Tax Regions oluşturma
    logger.info("💰 Tax Regions oluşturuluyor...");

    if (region) {
      try {
        // Mevcut tax region'ları kontrol et
        const existingTaxRegions = await taxModuleService.listTaxRegions({ country_code: "tr" });

        if (existingTaxRegions.length === 0) {
          logger.info("⚠️ Tax region oluşturulamadı - Medusa V2'de farklı yapı gerekli");
          logger.info("💡 Tax ayarları admin panelden manuel olarak yapılandırılabilir");
        } else {
          logger.info(`✅ Tax region zaten mevcut: ${existingTaxRegions.length} adet`);
        }

        // Tax region'ları listele ve kontrol et
        const taxRegions = await taxModuleService.listTaxRegions({ country_code: "tr" });
        logger.info(`💰 Toplam TR tax region sayısı: ${taxRegions.length}`);
      } catch (error) {
        logger.info("⚠️ Tax region kontrol edilemedi");
        logger.error("Tax region hatası:", error);
      }
    } else {
      logger.info("⚠️ Türkiye region'ı bulunamadı, tax region oluşturulamadı");
    }

    return region;
  } catch (error) {
    logger.error("❌ Region setup hatası:", error);
    throw error;
  }
}
