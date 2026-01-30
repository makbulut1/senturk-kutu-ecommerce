import { MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
    createRegionsWorkflow,
    createTaxRegionsWorkflow,
} from "@medusajs/medusa/core-flows";
import * as SeedData from "./data";

/**
 * Sets up regions and tax regions for the store.
 * 
 * @param container - The Medusa container.
 * @returns The created regions.
 */
export async function setupRegionsAndTaxes(container: MedusaContainer) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);

    logger.info("Step 2: Configuring regions and taxes...");

    // 1. Create Regions (e.g., Europe)
    const { result: regionResult } = await createRegionsWorkflow(container).run({
        input: { regions: SeedData.REGIONS },
    });

    // 2. Setup Tax Regions for each configured country
    logger.info("Creating tax regions for countries...");
    await createTaxRegionsWorkflow(container).run({
        input: SeedData.COUNTRIES.map((country_code) => ({
            country_code,
            provider_id: "tp_system", // Using system default tax provider
        })),
    });

    return { region: regionResult[0] };
}
