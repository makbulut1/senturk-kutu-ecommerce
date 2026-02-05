import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import { linkSalesChannelsToApiKeyWorkflow } from '@medusajs/medusa/core-flows';

/**
 * Configures API Key settings
 * - Creates "Şentürk Kutu API Key"
 * - Creates a publishable type API key
 * - Links it to the sales channel
 */
export async function setupApiKey({ container }: ExecArgs, user: unknown, salesChannel: unknown) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const apiKeyModuleService = container.resolve(Modules.API_KEY);

  logger.info('🔑 Creating API Key...');

  try {
    // If user exists use their ID, otherwise use system
    const [apiKey] = await apiKeyModuleService.createApiKeys([
      {
        title: 'Şentürk Kutu API Key',
        type: 'publishable',
        created_by: user ? (user as any).id : 'system', // eslint-disable-line @typescript-eslint/no-explicit-any
      },
    ]);

    logger.info('✅ API Key created!');
    logger.info(`🔑 API Key ID: ${apiKey.id}`);
    logger.info(`🔑 API Key Title: ${apiKey.title}`);
    logger.info(`🔑 Created by: ${user ? (user as any).email : 'system'}`); // eslint-disable-line @typescript-eslint/no-explicit-any

    // Link API Key to the sales channel
    logger.info('🔗 Linking API Key to the sales channel...');
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: apiKey.id,
        add: [(salesChannel as any).id], // eslint-disable-line @typescript-eslint/no-explicit-any
      },
    });

    logger.info('✅ API Key successfully linked to the sales channel!');
    return apiKey;
  } catch (_error) {
    logger.error('❌ API Key creation error:', _error);
    throw _error;
  }
}
