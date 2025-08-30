import { ExecArgs } from "@medusajs/framework/types";
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils";
import * as shell from "child_process";

/**
 * Admin kullanıcısı ayarlarını yapılandırır
 * - admin@senturk-kutu.com kullanıcısını oluşturur
 * - Şifre: admin123
 * - Eğer kullanıcı zaten varsa, mevcut kullanıcıyı döndürür
 */
export async function setupUser({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER);
  const userModuleService = container.resolve(Modules.USER);

  logger.info("👤 Admin kullanıcısı oluşturuluyor...");
  
  try {
    // Önce mevcut kullanıcıyı kontrol et
    const [existingUser] = await userModuleService.listUsers({
      email: "admin@senturk-kutu.com",
    });

    if (existingUser) {
      logger.info("✅ Admin kullanıcısı zaten mevcut!");
      logger.info(`👤 User found: ${existingUser.email}`);
      return existingUser;
    }

    // Synchronous shell execution to create user with password
    try {
      shell.execSync("yarn medusa user -e admin@senturk-kutu.com -p admin123", { stdio: 'inherit' });
      logger.info("✅ Admin kullanıcısı oluşturuldu!");
    } catch (error) {
      logger.info("⚠️ User creation failed, trying to create without password...");
      
      // Fallback: şifre olmadan kullanıcı oluştur
      const [newUser] = await userModuleService.createUsers([{
        email: "admin@senturk-kutu.com",
        first_name: "Şentürk",
        last_name: "Kutu",
      }]);
      logger.info("✅ Admin kullanıcısı oluşturuldu (password olmadan)!");
      logger.info("💡 Şifre ayarlamak için: yarn medusa user --invite admin@senturk-kutu.com");
      return newUser;
    }

    // Oluşturulan kullanıcıyı getir
    const [user] = await userModuleService.listUsers({
      email: "admin@senturk-kutu.com",
    });
    
    logger.info(`👤 User found: ${user.email}`);
    return user;
  } catch (error) {
    logger.error("❌ User oluşturma hatası:", error);
    throw error;
  }
}
