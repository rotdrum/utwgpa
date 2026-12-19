ALTER TABLE `register_special_settings`
  ADD COLUMN `score_published_mid` tinyint(1) NOT NULL DEFAULT 0 AFTER `reporting_open`,
  ADD COLUMN `score_published_high` tinyint(1) NOT NULL DEFAULT 0 AFTER `score_published_mid`,
  ADD COLUMN `reporting_open_mid` tinyint(1) NOT NULL DEFAULT 0 AFTER `score_published_high`,
  ADD COLUMN `reporting_open_high` tinyint(1) NOT NULL DEFAULT 0 AFTER `reporting_open_mid`;

UPDATE `register_special_settings`
SET `score_published_mid` = `score_published`,
    `score_published_high` = `score_published`,
    `reporting_open_mid` = `reporting_open`,
    `reporting_open_high` = `reporting_open`
WHERE `id` = 1 AND `academic_year` = 2570;
