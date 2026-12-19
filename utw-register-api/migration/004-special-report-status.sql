ALTER TABLE `register_special_score_mid`
  ADD COLUMN IF NOT EXISTS `withdrawn_at` datetime DEFAULT NULL AFTER `reported_at`;

ALTER TABLE `register_special_score_high`
  ADD COLUMN IF NOT EXISTS `withdrawn_at` datetime DEFAULT NULL AFTER `reported_at`;
