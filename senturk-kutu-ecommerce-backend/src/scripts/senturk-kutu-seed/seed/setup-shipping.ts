import { MedusaContainer } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils';
import {
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
} from '@medusajs/medusa/core-flows';

/**
 * Configures Logistics settings
 * - Creates stock locations
 * - Creates shipping profiles
 * - Creates shipping options
 */
export async function setupShipping({
  container,
  _storeId,
  salesChannelId,
  regionId,
}: {
  container: MedusaContainer;
  _storeId: string;
  salesChannelId: string;
  regionId: string;
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
  const link = container.resolve(ContainerRegistrationKeys.LINK);

  logger.info('🚚 Configuring logistics settings...');

  try {
    // 1. Stock location check and creation
    const stockLocationModuleService = container.resolve(Modules.STOCK_LOCATION);
    let [stockLocation] = await stockLocationModuleService.listStockLocations({
      name: 'Şentürk Kutu Depo',
    });

    if (!stockLocation) {
      const { result: stockLocationResult } = await createStockLocationsWorkflow(container).run({
        input: {
          locations: [
            {
              name: 'Şentürk Kutu Depo',
              address: { address_1: 'Istanbul', country_code: 'tr' },
            },
          ],
        },
      });
      stockLocation = stockLocationResult[0];
      logger.info("✅ 'Şentürk Kutu Depo' (Warehouse) created!");
    }

    // 2. Link Sales Channel to Stock Location
    try {
      await linkSalesChannelsToStockLocationWorkflow(container).run({
        input: { id: stockLocation.id, add: [salesChannelId] },
      });
    } catch (_e) {
      // Connection might already exist, continue silently
    }

    // 3. Setup Fulfillment Provider Link
    try {
      await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
        [Modules.FULFILLMENT]: { fulfillment_provider_id: 'manual_manual' },
      });
    } catch (_e) {
      // Connection might already exist, continue silently
    }

    // 4. Shipping profile check and creation
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({
      type: 'default',
    });
    let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

    if (!shippingProfile) {
      const { result } = await createShippingProfilesWorkflow(container).run({
        input: { data: [{ name: 'Şentürk Kutu Standard Shipping', type: 'default' }] },
      });
      shippingProfile = result[0];
    }

    // 5. Fulfillment Set & Zone check and creation
    let [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets(
      { name: 'Turkey Shipping' },
      { relations: ['service_zones'] },
    );

    if (!fulfillmentSet) {
      const fulfillmentSets = await fulfillmentModuleService.createFulfillmentSets([
        {
          name: 'Turkey Shipping',
          type: 'shipping',
          service_zones: [
            {
              name: 'Turkey',
              geo_zones: [{ country_code: 'tr', type: 'country' }],
            },
          ],
        },
      ]);
      fulfillmentSet = fulfillmentSets[0];
      logger.info('✅ Fulfillment set created!');
    }

    // Link fulfillment set to stock location
    try {
      await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
        [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
      });
    } catch (_e) {
      // Connection might already exist, continue silently
    }

    // 6. Create shipping options (try-catch to avoid duplicate errors)
    try {
      await createShippingOptionsWorkflow(container).run({
        input: [
          {
            name: 'Standard Shipping',
            price_type: 'flat',
            provider_id: 'manual_manual',
            service_zone_id: fulfillmentSet.service_zones[0].id,
            shipping_profile_id: shippingProfile.id,
            type: { label: 'Standard', description: 'Delivery in 2-3 days.', code: 'standard' },
            prices: [{ region_id: regionId, amount: 10 }],
            rules: [
              { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
              { attribute: 'is_return', value: 'false', operator: 'eq' },
            ],
          },
          {
            name: 'Express Shipping',
            price_type: 'flat',
            provider_id: 'manual_manual',
            service_zone_id: fulfillmentSet.service_zones[0].id,
            shipping_profile_id: shippingProfile.id,
            type: { label: 'Express', description: 'Delivery in 24 hours.', code: 'express' },
            prices: [{ region_id: regionId, amount: 20 }],
            rules: [
              { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
              { attribute: 'is_return', value: 'false', operator: 'eq' },
            ],
          },
        ],
      });
      logger.info('✅ Shipping options created!');
    } catch (_e) {
      logger.info('ℹ️ Shipping options might already exist.');
    }

    logger.info('✅ Logistics settings configured successfully!');
    return {
      stockLocation,
      shippingProfile,
    };
  } catch (error) {
    logger.error('❌ Logistics settings error:', error);
    throw error;
  }
}
