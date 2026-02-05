import { MedusaContainer } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import * as shell from 'child_process';

/**
 * Configures Admin user settings
 * - Creates admin@senturk-kutu.com user
 * - Password: admin123
 * - If user already exists, returns the existing user
 */
export async function setupAdminUser(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const userModuleService = container.resolve(Modules.USER);

  logger.info('👤 Creating admin user...');

  try {
    // Check for existing user first
    const [existingUser] = await userModuleService.listUsers({
      email: 'admin@senturk-kutu.com',
    });

    if (existingUser) {
      logger.info('✅ Admin user already exists!');
      logger.info(`👤 User found: ${existingUser.email}`);
      return { adminUser: existingUser };
    }

    // Synchronous shell execution to create user with password
    try {
      shell.execSync('npx medusa user -e admin@senturk-kutu.com -p admin123', { stdio: 'inherit' });
      logger.info('✅ Admin user created!');
    } catch {
      logger.info('⚠️ User creation failed, trying to create without password...');

      // Fallback: create user without password
      const [newUser] = await userModuleService.createUsers([
        {
          email: 'admin@senturk-kutu.com',
          first_name: 'Şentürk',
          last_name: 'Kutu',
        },
      ]);
      logger.info('✅ Admin user created (without password)!');
      logger.info('💡 To set a password: yarn medusa user --invite admin@senturk-kutu.com');
      return { adminUser: newUser };
    }

    // Retrieve the created user
    const [user] = await userModuleService.listUsers({
      email: 'admin@senturk-kutu.com',
    });

    logger.info(`👤 User found: ${user.email}`);
    return { adminUser: user };
  } catch (error) {
    logger.error('❌ User creation error:', error);
    throw error;
  }
}
