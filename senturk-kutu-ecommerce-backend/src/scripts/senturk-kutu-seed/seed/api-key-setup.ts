import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import { linkSalesChannelsToApiKeyWorkflow } from '@medusajs/medusa/core-flows';
import fs from 'fs';
import path from 'path';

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

    // Automatically update storefront .env.local if it exists
    try {
      const storefrontEnvPath = process.env.STOREFRONT_ENV_FILE_PATH || path.resolve(process.cwd(), '../senturk-kutu-ecommerce-storefront/.env.local');
      if (fs.existsSync(storefrontEnvPath)) {
        logger.info(`📝 Updating storefront .env.local at: ${storefrontEnvPath}`);
        let envContent = fs.readFileSync(storefrontEnvPath, 'utf8');

        if (envContent.includes('NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=')) {
          envContent = envContent.replace(
            /NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=.*/,
            `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${apiKey.token}`
          );
          fs.writeFileSync(storefrontEnvPath, envContent);
          logger.info('✅ Storefront .env.local updated successfully!');
        } else {
          logger.warn('⚠️ NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY not found in storefront .env.local');
        }
      }
    } catch (envError) {
      logger.warn(`⚠️ Could not update storefront .env.local: ${envError.message}`);
    }

    return apiKey;
  } catch (_error) {
    logger.error('❌ API Key creation error:', _error);
    throw _error;
  }
}
