import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import { updateStoresWorkflow } from '@medusajs/medusa/core-flows';

/**
 * Configures Store settings
 * - Updates Store name to "Şentürk Kutu E-Ticaret"
 * - Supports TRY and EUR currencies
 */
export async function setupStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info('🏪 Updating store data...');

  try {
    const [store] = await storeModuleService.listStores();

    // Change Store name to Şentürk Kutu
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          name: 'Şentürk Kutu E-Ticaret',
          supported_currencies: [
            {
              currency_code: 'try',
              is_default: true,
            },
            {
              currency_code: 'eur',
            },
          ],
        },
      },
    });

    logger.info("✅ Store name updated to 'Şentürk Kutu E-Ticaret'!");
    return store;
  } catch (error) {
    logger.error('❌ Store update error:', error);
    throw error;
  }
}
