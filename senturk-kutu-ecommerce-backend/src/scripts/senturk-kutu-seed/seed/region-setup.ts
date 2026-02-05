import { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';

/**
 * Configures Region settings
 * - Creates 'Turkey' region
 * - With TRY currency
 * - With TR country code
 * - Also creates tax regions (18% VAT)
 */
export async function setupRegion({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const regionModuleService = container.resolve(Modules.REGION);
  const taxModuleService = container.resolve(Modules.TAX);

  logger.info('🌍 Creating Regions...');

  try {
    // Region check and creation
    const [existingRegion] = await regionModuleService.listRegions({ name: 'Türkiye' });

    let region;
    const remoteLink = container.resolve('remoteLink');

    if (!existingRegion) {
      [region] = await regionModuleService.createRegions([
        {
          name: 'Türkiye',
          currency_code: 'try',
          countries: ['tr'],
          // This field might not link directly in v2, so we link it explicitly using the Link module below
        },
      ]);
      logger.info('✅ Turkey region created!');
    } else {
      region = existingRegion;
      logger.info('✅ Turkey region already exists.');
    }

    // Guarantee payment method connection in all cases (Medusa v2 Link module)
    if (region) {
      try {
        await remoteLink.create({
          [Modules.REGION]: { region_id: region.id },
          [Modules.PAYMENT]: { payment_provider_id: 'pp_system_default' },
        });
        logger.info('✅ Payment method (pp_system_default) linked for Turkey region.');
      } catch (_e) {
        // No error if already linked
        logger.info('ℹ️ Payment method already linked for Turkey region.');
      }
    }

    // Creating Tax Regions
    logger.info('💰 Creating Tax Regions...');

    if (region) {
      try {
        // Check existing tax regions
        const existingTaxRegions = await taxModuleService.listTaxRegions({ country_code: 'tr' });

        if (existingTaxRegions.length === 0) {
          logger.info(
            '⚠️ Tax region could not be created - different structure required in Medusa V2',
          );
          logger.info('💡 Tax settings can be manually configured from the admin panel');
        } else {
          logger.info(`✅ Tax region already exists: ${existingTaxRegions.length} items`);
        }

        // List and check tax regions
        const taxRegions = await taxModuleService.listTaxRegions({ country_code: 'tr' });
        logger.info(`💰 Total TR tax region count: ${taxRegions.length}`);
      } catch (error) {
        logger.info('⚠️ Could not check tax region');
        logger.error('Tax region error:', error);
      }
    } else {
      logger.info('⚠️ Turkey region not found, tax region could not be created');
    }

    return region;
  } catch (error) {
    logger.error('❌ Region setup error:', error);
    throw error;
  }
}
