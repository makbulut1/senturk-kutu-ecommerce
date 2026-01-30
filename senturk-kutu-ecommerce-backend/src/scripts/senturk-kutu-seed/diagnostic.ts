// import { ExecArgs } from "@medusajs/framework/types";
// import {
//     ContainerRegistrationKeys,
//     Modules,
// } from "@medusajs/framework/utils";

// export default async function diagnostic({ container }: ExecArgs) {
//     const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
//     const storeModuleService = container.resolve(Modules.STORE);
//     const userModuleService = container.resolve(Modules.USER);
//     const remoteQuery = container.resolve(ContainerRegistrationKeys.REMOTE_QUERY);

//     try {
//         logger.info("--- DIAGNOSTIC V4 START ---");

//         // 1. Stores
//         const stores = await storeModuleService.listStores();
//         logger.info(`Stores found: ${stores.length}`);
//         logger.info(`RAW Stores: ${JSON.stringify(stores)}`);

//         // 2. Users
//         const users = await userModuleService.listUsers();
//         logger.info(`Users found: ${users.length}`);

//         // 3. Remote Query Store -> Location Link
//         const storeLocs = await remoteQuery({
//             store: {
//                 fields: ["id", "name", "default_location_id", "default_sales_channel_id"],
//             }
//         });
//         logger.info(`Store Links: ${JSON.stringify(storeLocs)}`);

//         // 4. Remote Query for all Stock Locations (just to be sure)
//         const allLocs = await remoteQuery({
//             stock_location: {
//                 fields: ["id", "name"],
//             }
//         });
//         logger.info(`All Stock Locations (via Query): ${JSON.stringify(allLocs)}`);

//         logger.info("--- DIAGNOSTIC V4 END ---");

//     } catch (error) {
//         logger.error("Diagnostic failed:", error);
//     }
// }
