import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import {
  updateStoresWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  createRegionsWorkflow,
  createTaxRegionsWorkflow,
  createUsersWorkflow,
} from "@medusajs/medusa/core-flows";
import * as shell from "child_process";
import { setupProduct } from "./seed/product-setup";

export default async function seedSenturkKutuData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);
  const apiKeyModuleService = container.resolve(Modules.API_KEY);
  const regionModuleService = container.resolve(Modules.REGION);
  const userModuleService = container.resolve(Modules.USER);
  const taxModuleService = container.resolve(Modules.TAX);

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

    // Admin kullanıcısı kontrolü ve oluşturma
    logger.info("👤 Admin kullanıcısı oluşturuluyor...");
    
    // Synchronous shell execution to create user with password
    try {
      shell.execSync("yarn medusa user -e admin@senturk-kutu.com -p admin123", { stdio: 'inherit' });
      logger.info("✅ Admin kullanıcısı oluşturuldu!");
    } catch (error) {
      logger.info("⚠️ User creation failed, trying to create without password...");
      
      // Fallback: create user without password
      const [existingUser] = await userModuleService.listUsers({ email: "admin@senturk-kutu.com" });
      if (!existingUser) {
        await userModuleService.createUsers([{
          email: "admin@senturk-kutu.com",
          first_name: "Şentürk",
          last_name: "Kutu",
        }]);
        logger.info("✅ Admin kullanıcısı oluşturuldu (password olmadan)!");
        logger.info("💡 Şifre ayarlamak için: yarn medusa user -e admin@senturk-kutu.com -p admin123");
      }
    }

    const [user] = await userModuleService.listUsers({ email: "admin@senturk-kutu.com" });
    logger.info(`👤 User found: ${user ? user.email : 'Not found'}`);

    // 1. Önce Regions oluşturma
    logger.info("🌍 Regions oluşturuluyor...");
    const [region] = await regionModuleService.listRegions({ name: "Türkiye" });
    if (!region) {
      await regionModuleService.createRegions([{
        name: "Türkiye",
        currency_code: "try",
        countries: ["tr"],
        payment_providers: ["pp_system_default"],
      }]);
      logger.info("✅ Türkiye region'ı oluşturuldu!");
    } else {
      logger.info("✅ Türkiye region'ı zaten mevcut!");
    }

    // Tax Regions oluşturma
    // TODO: Fix workflow input format
    // await createTaxRegionsWorkflow(container).run({
    //   input: {
    //     tax_regions: [
    //       {
    //         name: "TR %18 KDV",
    //         region_id: "tr",
    //         tax_rate: 18,
    //       },
    //     ],
    //   },
    // });
    
    // 2. Sonra API Key'i oluşturma
    logger.info("🔑 API Key oluşturuluyor...");
    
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

    // 3. API Key'i satış kanalına bağla
    logger.info("🔗 API Key'i satış kanalına bağlanıyor...");
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: apiKey.id,
        add: [defaultSalesChannel[0].id],
      },
    });
    
    logger.info("✅ API Key satış kanalına bağlandı!");

    // 4. Tax Regions oluşturma
    logger.info("💰 Tax Regions oluşturuluyor...");
    
    // Önce oluşturduğumuz region'ı tekrar al
    const [turkeyRegion] = await regionModuleService.listRegions({ name: "Türkiye" });
    
    if (turkeyRegion) {
      try {
        // Tax region oluştur
        const [taxRegion] = await taxModuleService.createTaxRegions([{
          country_code: "tr",
          province_code: null,
          parent_id: null,
          default_tax_rate: 18, // %18 KDV
        }]);
        
        logger.info("✅ Türkiye için %18 KDV tax region'ı oluşturuldu!");
        logger.info(`💰 Tax Region ID: ${taxRegion.id}`);
        logger.info(`💰 Tax Rate: %${taxRegion.default_tax_rate}`);
        
        // Tax region'ları listele ve kontrol et
        const taxRegions = await taxModuleService.listTaxRegions({ country_code: "tr" });
        logger.info(`💰 Toplam TR tax region sayısı: ${taxRegions.length}`);
      } catch (error) {
        logger.info("⚠️ Tax region zaten mevcut veya oluşturulamadı");
        logger.error("Tax region hatası:", error);
        
        // Mevcut tax region'ları kontrol et
        const existingTaxRegions = await taxModuleService.listTaxRegions({ country_code: "tr" });
        logger.info(`💰 Mevcut TR tax region sayısı: ${existingTaxRegions.length}`);
      }
    } else {
      logger.info("⚠️ Türkiye region'ı bulunamadı, tax region oluşturulamadı");
    }

    // ========================================
    // 8. PRODUCT AYARLARI
    // ========================================
    logger.info("\n📦 8. Product ayarları yapılandırılıyor...");
    await setupProduct({ container });
    
    logger.info("💡 Şimdi admin panelden ürünleri görüntüleyebilir ve düzenleyebilirsiniz!");
    logger.info("💡 Kategoriler: Karton Kutular, Mukavva Kutular, Kutu Aksesuarları");
    logger.info("💡 Örnek ürün: Karton Kutu 25x15x15 cm (15₺ - 23₺)");
    logger.info("💡 Store adı artık 'Şentürk Kutu E-Ticaret' olarak görünecek!");
    logger.info("💡 Admin panelde Settings > General'dan store bilgilerini görebilirsiniz!");
    
  } catch (error) {
    logger.error("❌ Seed hatası:", error);
    logger.info("💡 Hata oluştu ama temel sistem çalışıyor olabilir");
  }
}
