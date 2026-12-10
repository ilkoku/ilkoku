-- Giriş deneme sınırı: başarısız giriş denemeleri (e-posta ve IP özetleri).
-- Ham e-posta veya IP saklanmaz; yalnız SHA-256 özetleri tutulur.
-- Kayıtlar 24 saatten eski olunca uygulama tarafından silinir.
CREATE TABLE `LoginFailure` (
  `id` CHAR(36) NOT NULL,
  `emailHash` CHAR(64) NOT NULL,
  `ipHash` CHAR(64) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  INDEX `LoginFailure_emailHash_createdAt_idx`
    (`emailHash`, `createdAt`),
  INDEX `LoginFailure_ipHash_createdAt_idx`
    (`ipHash`, `createdAt`),
  INDEX `LoginFailure_createdAt_idx`
    (`createdAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
