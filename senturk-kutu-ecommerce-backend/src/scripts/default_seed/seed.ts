import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys } from '@medusajs/framework/utils';

// Module Imports
import { setupStoreAndSalesChannel } from './seed/store';
import { setupRegionsAndTaxes } from './seed/regions';
import { setupStockAndFulfillment } from './seed/fulfillment';
import { setupApiKeys } from './seed/api-keys';
import { setupProductsAndInventory } from './seed/products';
import { setupAdminUser } from './seed/admin-user';

/**
 * Main Demo Data Seeder for Medusa v2.
 *
 * This script orchestrates the entire seeding process by breaking it down
 * into logical steps, each handled by its own module.
 *
 * Steps:
 * 1. Store & Sales Channels: Basic configuration & currencies.
 * 2. Regions & Taxes: Geographical setup & tax rules.
 * 3. Logistics: Stock locations, shipping profiles, and options.
 * 4. API Keys: Setup publishable keys for the storefront.
 * 5. Content: Categories, products, variants, and inventory.
 * 6. Admin User: Create admin user with password.
 */
export default async function seedDemoData({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

  logger.info('==========================================');
  logger.info('  STARTING ENGINE: DEMO DATA SEEDING  ');
  logger.info('==========================================');

  const startTime = Date.now();

  try {
    // Phase 1: Basic Infrastructure
    const { store, defaultSalesChannel } = await setupStoreAndSalesChannel(container);

    // Phase 2: Geographic Configuration
    const { region } = await setupRegionsAndTaxes(container);

    // Phase 3: Logistics & Fulfillment
    const { stockLocation, shippingProfile } = await setupStockAndFulfillment(
      container,
      store.id,
      defaultSalesChannel[0].id,
      region.id,
    );

    // Phase 4: Security & Access
    await setupApiKeys(container, defaultSalesChannel[0].id);

    // Phase 5: Products & Inventory
    await setupProductsAndInventory(
      container,
      shippingProfile.id,
      defaultSalesChannel[0].id,
      stockLocation.id,
    );

    // Phase 6: Create Admin User
    const { adminUser: _adminUser } = await setupAdminUser(container);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info('==========================================');
    logger.info(`  SEEDING SUCCESSFUL! Duration: ${duration}s  `);
    logger.info('==========================================');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    // Keeping 'error: any' for logger.error(error.message) usage below
    logger.error('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
    logger.error(`  SEEDING CRITICAL FAILURE: ${error.message}`);
    logger.error('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');

    // Re-throw to ensure the process exits with an error code
    throw error;
  }
}
