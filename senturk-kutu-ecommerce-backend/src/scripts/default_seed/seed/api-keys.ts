import { MedusaContainer } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, ApiKeyType } from '@medusajs/framework/utils';
import {
  createApiKeysWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
} from '@medusajs/medusa/core-flows';

/**
 * Sets up publishable API keys and links them to the default sales channel.
 *
 * @param container - Medusa Container
 * @param salesChannelId - Sales Channel ID to link with the key
 * @returns The created or existing API key
 */
export async function setupApiKeys(container: MedusaContainer, salesChannelId: string) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const query = container.resolve(ContainerRegistrationKeys.QUERY);

  logger.info('Step 4: Configuring API keys...');

  // 1. Check for existing publishable keys
  const { data: apiKeys } = await query.graph({
    entity: 'api_key',
    fields: ['id'],
    filters: { type: 'publishable' } as any,
  });

  let publishableApiKey: any = apiKeys?.[0];

  // 2. Create if not exists
  if (!publishableApiKey) {
    logger.info('Creating new publishable API key for Webshop...');
    const { result } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [{ title: 'Webshop', type: 'publishable', created_by: '' }] as any,
      },
    });
    publishableApiKey = result[0];
  }

  // 3. Link Sales Channel to API Key
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableApiKey.id, add: [salesChannelId] },
  });

  return publishableApiKey;
}


