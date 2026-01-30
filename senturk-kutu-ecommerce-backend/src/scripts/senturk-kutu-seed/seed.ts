import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
} from "@medusajs/framework/utils";

// ŞENTüRK KUTU - Modüler setup fonksiyonları
import { setupStore } from "./seed/store-setup";
import { setupSalesChannel } from "./seed/sales-channel-setup";
import { setupUser } from "./seed/user-setup";
import { setupApiKey } from "./seed/api-key-setup";
import { setupRegion } from "./seed/region-setup";
import { setupProduct } from "./seed/product-setup";
import { setupShipping } from "./seed/setup-shipping";

/**
 * ŞENTüRK KUTU - Ana Seed Fonksiyonu
 * 
 * Bu fonksiyon Şentürk Kutu e-ticaret platformunun tüm temel verilerini oluşturur:
 * 1. Store ayarları (ad, para birimi)
 * 2. Satış kanalı oluşturma ve bağlama
 * 3. Admin kullanıcısı oluşturma
 * 4. API Key oluşturma ve bağlama
 * 5. Region ve tax ayarları
 * 6. Ürün kategorileri ve örnek ürünler
 * 7. Lojistik ayarları
 */
export default async function seedSenturkKutuData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

  logger.info("🔄 Şentürk Kutu kapsamlı seed başlatılıyor...");
  logger.info("📋 İşlem sırası: Store → Sales Channel → User → API Key → Region → Products");

  try {
    // ========================================
    // 1. STORE AYARLARI
    // ========================================
    const store = await setupStore({ container, args: [] });

    // ========================================
    // 2. SATIŞ KANALI AYARLARI
    // ========================================
    const salesChannel = await setupSalesChannel({ container, args: [] });

    // ========================================
    // 3. ADMIN KULLANICISI AYARLARI
    // ========================================
    const user = await setupUser({ container, args: [] });

    // ========================================
    // 4. API KEY AYARLARI
    // ========================================
    const apiKey = await setupApiKey({ container, args: [] }, user, salesChannel);

    // ========================================
    // 5. REGION VE TAX AYARLARI
    // ========================================
    const region = await setupRegion({ container, args: [] });

    // ========================================
    // 6. ÜRÜN AYARLARI
    // ========================================
    logger.info("\n📦 Ürün ayarları yapılandırılıyor...");
    const productResult = await setupProduct({ container, args: [] });

    // ========================================
    // 7. LOJİSTİK AYARLARI
    // ========================================
    logger.info("\n🚚 Lojistik ayarları yapılandırılıyor...");
    // container: MedusaContainer,
    // storeId: string,
    // salesChannelId: string,
    // regionId: string
    const shippingResult = await setupShipping({ container, storeId: store.id, salesChannelId: salesChannel.id, regionId: region.id });

    // ========================================
    // 8. BAŞARI RAPORU
    // ========================================
    logger.info("\n🎉 Şentürk Kutu seed işlemi başarıyla tamamlandı!");
    logger.info("=".repeat(60));
    logger.info("📊 ÖZET RAPOR:");
    logger.info(`🏪 Store: ${store?.name || 'Şentürk Kutu E-Ticaret'}`);
    logger.info(`📢 Sales Channel: ${salesChannel?.name || 'Şentürk Kutu Satış Kanalı'}`);
    logger.info(`👤 Admin User: ${user?.email || 'admin@senturk-kutu.com'}`);
    logger.info(`🔑 API Key: ${apiKey?.title || 'Şentürk Kutu API Key'}`);
    logger.info(`🌍 Region: ${region?.name || 'Türkiye'}`);
    logger.info(`📦 Ürünler: ${productResult?.totalProducts || 8} adet`);
    logger.info(`📁 Kategoriler: ${productResult?.totalCategories || 3} adet`);
    logger.info("=".repeat(60));
    logger.info("🚀 SİSTEM HAZIR!");
    logger.info("💻 Admin Panel: http://localhost:7001");
    logger.info("🛍️ Storefront: http://localhost:3000");
    logger.info("💡 Ürün resimleri admin panelden yüklenebilir!");

  } catch (error) {
    logger.error("❌ Seed hatası:", error);
    logger.info("💡 Hata oluştu ama temel sistem çalışıyor olabilir");
    logger.info("🔧 Hata durumunda: yarn medusa db:migrate && yarn seed");
  }
}
