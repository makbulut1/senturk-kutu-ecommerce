import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import { updateStoresWorkflow } from '@medusajs/medusa/core-flows';

/**
 * Configures Sales Channel settings
 * - Creates "Şentürk Kutu Sales Channel"
 * - Links the Store to the sales channel
 */
export async function setupSalesChannel({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
  const storeModuleService = container.resolve(Modules.STORE);

  logger.info('📢 Configuring sales channel settings...');

  try {
    // Sales channel check
    let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
      name: 'Şentürk Kutu Satış Kanalı',
    });

    if (!defaultSalesChannel.length) {
      logger.info('📢 Creating Şentürk Kutu sales channel...');
      defaultSalesChannel = await salesChannelModuleService.createSalesChannels([
        {
          name: 'Şentürk Kutu Satış Kanalı',
          description: 'Official sales channel for Şentürk Kutu',
        },
      ]);
      logger.info('✅ Şentürk Kutu sales channel created!');
    } else {
      logger.info('✅ Şentürk Kutu sales channel already exists!');
    }

    // Link Store to the sales channel
    const [store] = await storeModuleService.listStores();
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          default_sales_channel_id: defaultSalesChannel[0].id,
        },
      },
    });

    logger.info('✅ Store successfully linked to the sales channel!');
    return defaultSalesChannel[0];
  } catch (error) {
    logger.error('❌ Sales channel setup error:', error);
    throw error;
  }
}
