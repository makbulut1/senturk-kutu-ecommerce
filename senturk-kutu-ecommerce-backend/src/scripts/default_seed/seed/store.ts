import { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils";
import {
    createWorkflow,
    transform,
    WorkflowResponse,
} from "@medusajs/framework/workflows-sdk";
import {
    createSalesChannelsWorkflow,
    updateStoresStep,
    updateStoresWorkflow,
} from "@medusajs/medusa/core-flows";
import * as SeedData from "./data";

/**
 * Workflow to update store currencies.
 * This is a internal workflow used specifically during seeding.
 */
const updateStoreCurrenciesWorkflow = createWorkflow(
    "update-store-currencies",
    (input: {
        supported_currencies: { currency_code: string; is_default?: boolean }[];
        store_id: string;
    }) => {
        const normalizedInput = transform({ input }, (data) => {
            return {
                selector: { id: data.input.store_id },
                update: {
                    supported_currencies: data.input.supported_currencies.map(
                        (currency) => ({
                            currency_code: currency.currency_code,
                            is_default: currency.is_default ?? false,
                        })
                    ),
                },
            };
        });

        const stores = updateStoresStep(normalizedInput);
        return new WorkflowResponse(stores);
    }
);

/**
 * Sets up the initial store configuration, currencies, and default sales channel.
 * 
 * @param container - The Medusa container for dependency injection.
 * @returns The initialized store and default sales channel.
 */
export async function setupStoreAndSalesChannel(container: MedusaContainer) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
    const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL);
    const storeModuleService = container.resolve(Modules.STORE);

    logger.info("Step 1: Configuring store and sales channels...");

    // 1. Get the primary store
    const [store] = await storeModuleService.listStores();
    if (!store) {
        throw new Error("No store found. Please ensure the database is initialized.");
    }

    // 2. Clear/Setup Default Sales Channel
    let defaultSalesChannel = await salesChannelModuleService.listSalesChannels({
        name: "Default Sales Channel",
    });

    if (!defaultSalesChannel.length) {
        logger.info("Creating default sales channel...");
        const { result } = await createSalesChannelsWorkflow(container).run({
            input: { salesChannelsData: [{ name: "Default Sales Channel" }] },
        });
        defaultSalesChannel = result;
    }

    // 3. Update Store Currencies
    logger.info("Updating store currencies...");
    await updateStoreCurrenciesWorkflow(container).run({
        input: {
            store_id: store.id,
            supported_currencies: SeedData.STORE_CURRENCIES,
        },
    });

    // 4. Link Store to Default Sales Channel
    await updateStoresWorkflow(container).run({
        input: {
            selector: { id: store.id },
            update: { default_sales_channel_id: defaultSalesChannel[0].id },
        },
    });

    return { store, defaultSalesChannel };
}
