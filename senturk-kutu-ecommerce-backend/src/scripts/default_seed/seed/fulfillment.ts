import { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
    createShippingOptionsWorkflow,
    createShippingProfilesWorkflow,
    createStockLocationsWorkflow,
    linkSalesChannelsToStockLocationWorkflow,
    updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import * as SeedData from "./data";

/**
 * Configures fulfillment logistics including locations, profiles, and shipping options.
 * 
 * @param container - Medusa Container
 * @param storeId - Primary store ID
 * @param salesChannelId - Default sales channel ID
 * @param regionId - Primary region ID
 */
export async function setupStockAndFulfillment(
    container: MedusaContainer,
    storeId: string,
    salesChannelId: string,
    regionId: string
) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
    const link = container.resolve(ContainerRegistrationKeys.LINK);
    const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);

    logger.info("Step 3: Configuring logistics (Stock & Fulfillment)...");

    // 1. Setup Stock Locations
    const { result: stockLocationResult } = await createStockLocationsWorkflow(container).run({
        input: { locations: SeedData.STOCK_LOCATIONS },
    });
    const stockLocation = stockLocationResult[0];

    // 2. Link store to default location
    await updateStoresWorkflow(container).run({
        input: {
            selector: { id: storeId },
            update: { default_location_id: stockLocation.id },
        },
    });

    // 3. Link fulfillment provider to stock location
    await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
        [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
    });

    // 4. Setup Shipping Profile
    const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({ type: "default" });
    let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

    if (!shippingProfile) {
        logger.info("Creating default shipping profile...");
        const { result } = await createShippingProfilesWorkflow(container).run({
            input: { data: [{ name: "Default Shipping Profile", type: "default" }] },
        });
        shippingProfile = result[0];
    }

    // 5. Setup Fulfillment Sets (Zones and Geo Zones)
    logger.info("Creating fulfillment sets...");
    const fulfillmentSets = await fulfillmentModuleService.createFulfillmentSets(SeedData.FULFILLMENT_SETS);
    const fulfillmentSet = fulfillmentSets[0];

    // Link fulfillment set to stock location
    await link.create({
        [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
        [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    });

    // 6. Create Shipping Options (Standard & Express)
    logger.info("Creating shipping options...");
    await createShippingOptionsWorkflow(container).run({
        input: [
            {
                name: "Standard Shipping",
                price_type: "flat",
                provider_id: "manual_manual",
                service_zone_id: fulfillmentSet.service_zones[0].id,
                shipping_profile_id: shippingProfile.id,
                type: { label: "Standard", description: "Ship in 2-3 days.", code: "standard" },
                prices: [
                    { currency_code: "usd", amount: 10 },
                    { currency_code: "eur", amount: 10 },
                    { region_id: regionId, amount: 10 },
                ],
                rules: [
                    { attribute: "enabled_in_store", value: "true", operator: "eq" },
                    { attribute: "is_return", value: "false", operator: "eq" },
                ],
            },
            {
                name: "Express Shipping",
                price_type: "flat",
                provider_id: "manual_manual",
                service_zone_id: fulfillmentSet.service_zones[0].id,
                shipping_profile_id: shippingProfile.id,
                type: { label: "Express", description: "Ship in 24 hours.", code: "express" },
                prices: [
                    { currency_code: "usd", amount: 10 },
                    { currency_code: "eur", amount: 10 },
                    { region_id: regionId, amount: 10 },
                ],
                rules: [
                    { attribute: "enabled_in_store", value: "true", operator: "eq" },
                    { attribute: "is_return", value: "false", operator: "eq" },
                ],
            },
        ],
    });

    // 7. Link Sales Channel to Stock Location
    await linkSalesChannelsToStockLocationWorkflow(container).run({
        input: { id: stockLocation.id, add: [salesChannelId] },
    });

    return { stockLocation, shippingProfile };
}
