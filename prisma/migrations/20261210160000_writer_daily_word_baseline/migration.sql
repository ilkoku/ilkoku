-- Günlük yazma hedefi: yazarın o günkü ilk görülen toplam kelime sayısı.
-- Bugün yazılan kelime = güncel toplam - startWords (en az 0).
CREATE TABLE `WriterDailyWordBaseline` (
  `id` CHAR(36) NOT NULL,
  `userId` CHAR(36) NOT NULL,
  `dayKey` CHAR(10) NOT NULL,
  `startWords` INT UNSIGNED NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

  UNIQUE INDEX `WriterDailyWordBaseline_userId_dayKey_key`
    (`userId`, `dayKey`),
  INDEX `WriterDailyWordBaseline_dayKey_idx`
    (`dayKey`),
  PRIMARY KEY (`id`),

  CONSTRAINT `WriterDailyWordBaseline_userId_fkey`
    FOREIGN KEY (`userId`) REFERENCES `User` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
