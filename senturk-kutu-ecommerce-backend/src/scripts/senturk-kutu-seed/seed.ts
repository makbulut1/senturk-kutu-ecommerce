import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys } from '@medusajs/framework/utils';

// ŞENTÜRK KUTU - Modular setup functions
import { setupStore } from './seed/store-setup';
import { setupSalesChannel } from './seed/sales-channel-setup';
import { setupUser } from './seed/user-setup';
import { setupApiKey } from './seed/api-key-setup';
import { setupRegion } from './seed/region-setup';
import { setupProduct } from './seed/product-setup';
import { setupShipping } from './seed/setup-shipping';

/**
 * ŞENTÜRK KUTU - Main Seed Function
 *
 * This function creates all core data for the Şentürk Kutu e-commerce platform:
 * 1. Store settings (name, currency)
 * 2. Sales channel creation and linking
 * 3. Admin user creation
 * 4. API Key creation and linking
 * 5. Region and tax settings
 * 6. Product categories and sample products
 * 7. Logistics settings
 */
export default async function seedSenturkKutuData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

  logger.info('🔄 Starting comprehensive Şentürk Kutu seed...');
  logger.info(
    '📋 Task order: Store → Sales Channel → User → API Key → Region → Shipping → Products',
  );

  try {
    // ========================================
    // 1. STORE SETTINGS
    // ========================================
    const store = await setupStore({ container, args: [] });

    // ========================================
    // 2. SALES CHANNEL SETTINGS
    // ========================================
    const salesChannel = await setupSalesChannel({ container, args: [] });

    // ========================================
    // 3. ADMIN USER SETTINGS
    // ========================================
    const user = await setupUser({ container, args: [] });

    // ========================================
    // 4. API KEY SETTINGS
    // ========================================
    const apiKey = await setupApiKey({ container, args: [] }, user, salesChannel);

    // ========================================
    // 5. REGION AND TAX SETTINGS
    // ========================================
    const region = await setupRegion({ container, args: [] });

    // ========================================
    // 6. LOGISTICS SETTINGS
    // ========================================
    logger.info('\n🚚 Configuring logistics settings...');
    const _shippingResult = await setupShipping({
      container,
      _storeId: store.id,
      salesChannelId: salesChannel.id,
      regionId: region.id,
    });

    // ========================================
    // 7. PRODUCT SETTINGS
    // ========================================
    logger.info('\n📦 Configuring product settings...');
    const productResult = await setupProduct({ container, args: [] });

    // ========================================
    // 8. SUCCESS REPORT
    // ========================================
    logger.info('\n🎉 Şentürk Kutu seed process completed successfully!');
    logger.info('='.repeat(60));
    logger.info('📊 SUMMARY REPORT:');
    logger.info(`Store: ${store?.name || 'Şentürk Kutu E-Commerce'}`);
    logger.info(`Sales Channel: ${salesChannel?.name || 'Şentürk Kutu Sales Channel'}`);
    logger.info(`Admin User: ${user?.email || 'admin@senturk-kutu.com'}`);
    logger.info(`API Key: ${apiKey?.title || 'Şentürk Kutu API Key'}`);
    logger.info(`Region: ${region?.name || 'Turkey'}`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    logger.info(`Products: ${(productResult as any)?.totalProducts || 8} units`);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    logger.info(`Categories: ${(productResult as any)?.totalCategories || 3} units`);
    logger.info('='.repeat(60));
    logger.info('🚀 SYSTEM READY!');
    logger.info('Admin Panel: http://localhost:7001');
    logger.info('Storefront: http://localhost:3000');
    logger.info('💡 Product images can be uploaded via the admin panel!');
  } catch (error) {
    logger.error('❌ Seed error:', error);
    logger.info('💡 An error occurred but the core system might still be functional');
    logger.info('🔧 In case of persistent errors: yarn medusa db:migrate && yarn seed');
  }
}
