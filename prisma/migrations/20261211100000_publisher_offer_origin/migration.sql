-- Yayınevi teklif yolu: kaydın yazar başvurusu mu, yayınevi teklifi mi
-- olduğunu ayırır. Mevcut kayıtların hepsi yazar başvurusudur.
ALTER TABLE `PublisherSubmission`
  ADD COLUMN `origin` ENUM('author_submission', 'publisher_offer') NOT NULL DEFAULT 'author_submission' AFTER `status`;

CREATE INDEX `PublisherSubmission_workId_origin_status_idx`
  ON `PublisherSubmission`(`workId`, `origin`, `status`);
