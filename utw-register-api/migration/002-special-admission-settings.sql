CREATE TABLE IF NOT EXISTS `register_special_settings` (
  `id` tinyint unsigned NOT NULL,
  `academic_year` smallint unsigned NOT NULL DEFAULT 2570,
  `score_published` tinyint(1) NOT NULL DEFAULT 0,
  `reporting_open` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `register_special_settings` (`id`, `academic_year`, `score_published`, `reporting_open`)
VALUES (1, 2570, 0, 0)
ON DUPLICATE KEY UPDATE `academic_year` = VALUES(`academic_year`);
