import { CreateInventoryLevelInput, MedusaContainer } from "@medusajs/framework/types";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
    createInventoryLevelsWorkflow,
    createProductCategoriesWorkflow,
    createProductsWorkflow,
} from "@medusajs/medusa/core-flows";
import * as SeedData from "./data";

/**
 * Seeds products, categories, and inventory levels.
 * 
 * @param container - Medusa Container
 * @param shippingProfileId - ID of the shipping profile to use for products
 * @param salesChannelId - ID of the sales channel to use for products
 * @param stockLocationId - ID of the stock location for inventory
 */
export async function setupProductsAndInventory(
    container: MedusaContainer,
    shippingProfileId: string,
    salesChannelId: string,
    stockLocationId: string
) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
    const query = container.resolve(ContainerRegistrationKeys.QUERY);

    logger.info("Step 5: Seeding products, categories, and inventory...");

    // 1. Create Product Categories
    logger.info("Creating product categories...");
    const { result: categoryResult } = await createProductCategoriesWorkflow(container).run({
        input: { product_categories: SeedData.PRODUCT_CATEGORIES },
    });

    // Map category names to IDs for easier product creation
    const categoryMap = categoryResult.reduce((acc, cat) => {
        acc[cat.name] = cat.id;
        return acc;
    }, {} as Record<string, string>);

    // 2. Create Products
    logger.info("Creating products and variants...");
    await createProductsWorkflow(container).run({
        input: {
            products: SeedData.PRODUCTS(categoryMap, shippingProfileId, salesChannelId)
        },
    });

    // 3. Setup Inventory Levels
    logger.info("Initializing inventory levels for all products...");
    const { data: inventoryItems } = await query.graph({
        entity: "inventory_item",
        fields: ["id"],
    });

    const inventoryLevels: CreateInventoryLevelInput[] = inventoryItems.map((item) => ({
        location_id: stockLocationId,
        stocked_quantity: 1000000, // Giving 1M stock to each item for demo
        inventory_item_id: item.id,
    }));

    await createInventoryLevelsWorkflow(container).run({
        input: { inventory_levels: inventoryLevels },
    });
}
