import { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
    createShippingOptionsWorkflow,
    createShippingProfilesWorkflow,
    createStockLocationsWorkflow,
    linkSalesChannelsToStockLocationWorkflow,
} from "@medusajs/medusa/core-flows";

/**
 * Lojistik ayarlarını yapılandırır
 * - Stock location oluşturur
 * - Shipping profile oluşturur
 * - Shipping options oluşturur
 */
export async function setupShipping({
    container,
    storeId,
    salesChannelId,
    regionId
}: {
    container: MedusaContainer,
    storeId: string,
    salesChannelId: string,
    regionId: string
}) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
    const fulfillmentModuleService = container.resolve(Modules.FULFILLMENT);
    const link = container.resolve(ContainerRegistrationKeys.LINK);

    logger.info("🚚 Lojistik ayarları yapılandırılıyor...");

    try {
        // 1. Stock location kontrolü ve oluşturma
        const stockLocationModuleService = container.resolve(Modules.STOCK_LOCATION);
        let [stockLocation] = await stockLocationModuleService.listStockLocations({ name: "Şentürk Kutu Depo" });

        if (!stockLocation) {
            const { result: stockLocationResult } = await createStockLocationsWorkflow(container).run({
                input: {
                    locations: [{
                        name: "Şentürk Kutu Depo",
                        address: { address_1: "İstanbul", country_code: "tr" }
                    }]
                },
            });
            stockLocation = stockLocationResult[0];
            logger.info("✅ 'Şentürk Kutu Depo' oluşturuldu!");
        }

        // 2. Link Sales Channel to Stock Location
        try {
            await linkSalesChannelsToStockLocationWorkflow(container).run({
                input: { id: stockLocation.id, add: [salesChannelId] },
            });
        } catch (e) { }

        // 3. Setup Fulfillment Provider Link
        try {
            await link.create({
                [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
                [Modules.FULFILLMENT]: { fulfillment_provider_id: "manual_manual" },
            });
        } catch (e) { }

        // 4. Shipping profile kontrolü ve oluşturma
        const shippingProfiles = await fulfillmentModuleService.listShippingProfiles({ type: "default" });
        let shippingProfile = shippingProfiles.length ? shippingProfiles[0] : null;

        if (!shippingProfile) {
            const { result } = await createShippingProfilesWorkflow(container).run({
                input: { data: [{ name: "Şentürk Kutu Standart Kargo", type: "default" }] },
            });
            shippingProfile = result[0];
        }

        // 5. Fulfillment Set & Zone kontrolü ve oluşturma
        let [fulfillmentSet] = await fulfillmentModuleService.listFulfillmentSets({ name: "Türkiye Gönderim" }, { relations: ["service_zones"] });

        if (!fulfillmentSet) {
            const fulfillmentSets = await fulfillmentModuleService.createFulfillmentSets([
                {
                    name: "Türkiye Gönderim",
                    type: "shipping",
                    service_zones: [
                        {
                            name: "Türkiye",
                            geo_zones: [{ country_code: "tr", type: "country" }]
                        }
                    ]
                }
            ]);
            fulfillmentSet = fulfillmentSets[0];
            logger.info("✅ Fulfillment set oluşturuldu!");
        }

        // Link fulfillment set to stock location
        try {
            await link.create({
                [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
                [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
            });
        } catch (e) { }

        // 6. Shipping options oluştur (Hata almamak için try-catch)
        try {
            await createShippingOptionsWorkflow(container).run({
                input: [
                    {
                        name: "Standart Kargo",
                        price_type: "flat",
                        provider_id: "manual_manual",
                        service_zone_id: fulfillmentSet.service_zones[0].id,
                        shipping_profile_id: shippingProfile.id,
                        type: { label: "Standart", description: "2-3 gün içinde teslim.", code: "standard" },
                        prices: [{ region_id: regionId, amount: 10 }],
                        rules: [
                            { attribute: "enabled_in_store", value: "true", operator: "eq" },
                            { attribute: "is_return", value: "false", operator: "eq" },
                        ],
                    },
                    {
                        name: "Hızlı Kargo",
                        price_type: "flat",
                        provider_id: "manual_manual",
                        service_zone_id: fulfillmentSet.service_zones[0].id,
                        shipping_profile_id: shippingProfile.id,
                        type: { label: "Hızlı", description: "24 saat içinde teslim.", code: "express" },
                        prices: [{ region_id: regionId, amount: 20 }],
                        rules: [
                            { attribute: "enabled_in_store", value: "true", operator: "eq" },
                            { attribute: "is_return", value: "false", operator: "eq" },
                        ],
                    },
                ],
            });
            logger.info("✅ Kargo seçenekleri oluşturuldu!");
        } catch (e) {
            logger.info("ℹ️ Kargo seçenekleri zaten mevcut olabilir.");
        }

        logger.info("✅ Lojistik ayarları başarıyla yapılandırıldı!");
        return {
            stockLocation,
            shippingProfile,
        };
    } catch (error) {
        logger.error("❌ Lojistik ayarları hatası:", error);
        throw error;
    }
}
