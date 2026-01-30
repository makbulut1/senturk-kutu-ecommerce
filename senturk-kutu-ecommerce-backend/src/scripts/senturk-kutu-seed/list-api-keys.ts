import { ExecArgs } from "@medusajs/framework/types";
import {
    ContainerRegistrationKeys,
    Modules,
} from "@medusajs/framework/utils";

export default async function listApiKeys({ container }: ExecArgs) {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
    const apiKeyModuleService = container.resolve(Modules.API_KEY);

    try {
        const [apiKeys, count] = await apiKeyModuleService.listAndCountApiKeys({
            type: "publishable"
        });

        logger.info(`--- API KEYS REPORT (${count} found) ---`);
        apiKeys.forEach((key, index) => {
            logger.info(`${index + 1}. Title: ${key.title}`);
            logger.info(`   ID: ${key.id}`);
            logger.info(`   Token: ${key.token}`);
            logger.info(`   Created By: ${key.created_by}`);
            logger.info(`   Created At: ${key.created_at}`);
            logger.info('---');
        });

    } catch (error) {
        logger.error("Failed to list API keys:", error);
    }
}
