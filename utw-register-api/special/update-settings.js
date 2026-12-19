const mysql = require("mysql2");
const root = require("../config-cors.js");
const _ = require("lodash");
const success = require("../response/success.js");
const error = require("../response/error.js");
const authorization = require("../response/authorization.js");

const db = mysql.createPool(root());

function hasValidToken(req, done) {
  if (!req.headers.authorization) return done(false);
  const bearerToken = req.headers.authorization.split(" ")[1];
  db.query("SELECT token FROM token_basic WHERE token = ? LIMIT 1", [bearerToken], (err, rows) => done(!err && rows && rows[0]));
}

module.exports = function (req, res) {
  hasValidToken(req, valid => {
    if (!valid) return authorization(res, "Token Invalid");
    const legacyScorePublished = Boolean(_.get(req.body, "score_published", false));
    const legacyReportingOpen = Boolean(_.get(req.body, "reporting_open", false));
    const hasLevels = req.body && req.body.levels && typeof req.body.levels === "object";
    const scorePublishedMid = hasLevels ? Boolean(_.get(req.body, "levels.mid.score_published", false)) : legacyScorePublished;
    const scorePublishedHigh = hasLevels ? Boolean(_.get(req.body, "levels.high.score_published", false)) : legacyScorePublished;
    const reportingOpenMid = hasLevels ? Boolean(_.get(req.body, "levels.mid.reporting_open", false)) : legacyReportingOpen;
    const reportingOpenHigh = hasLevels ? Boolean(_.get(req.body, "levels.high.reporting_open", false)) : legacyReportingOpen;
    const scorePublished = scorePublishedMid || scorePublishedHigh;
    const reportingOpen = reportingOpenMid || reportingOpenHigh;
    const year = Number(_.get(req.body, "academic_year", 2570));
    if (!Number.isInteger(year) || year < 2500 || year > 2700) return error(res, "Invalid academic year");
    if ((reportingOpenMid && !scorePublishedMid) || (reportingOpenHigh && !scorePublishedHigh)) return error(res, "เปิดรายงานตัวได้เมื่อเปิดประกาศผลคะแนนของระดับชั้นนั้นแล้ว");
    db.query(
      "INSERT INTO register_special_settings (id, academic_year, score_published, reporting_open, score_published_mid, score_published_high, reporting_open_mid, reporting_open_high) VALUES (1, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE academic_year = VALUES(academic_year), score_published = VALUES(score_published), reporting_open = VALUES(reporting_open), score_published_mid = VALUES(score_published_mid), score_published_high = VALUES(score_published_high), reporting_open_mid = VALUES(reporting_open_mid), reporting_open_high = VALUES(reporting_open_high)",
      [year, scorePublished ? 1 : 0, reportingOpen ? 1 : 0, scorePublishedMid ? 1 : 0, scorePublishedHigh ? 1 : 0, reportingOpenMid ? 1 : 0, reportingOpenHigh ? 1 : 0],
      err => {
        if (err) return error(res, err);
        db.query("SELECT id, academic_year, score_published, reporting_open, score_published_mid, score_published_high, reporting_open_mid, reporting_open_high, updated_at FROM register_special_settings WHERE id = 1", (selectErr, rows) => {
          if (selectErr) return error(res, selectErr);
          const row = rows[0];
          return success(res, { ...row, score_published: Boolean(row.score_published), reporting_open: Boolean(row.reporting_open), score_published_mid: Boolean(row.score_published_mid), score_published_high: Boolean(row.score_published_high), reporting_open_mid: Boolean(row.reporting_open_mid), reporting_open_high: Boolean(row.reporting_open_high), levels: { mid: { score_published: Boolean(row.score_published_mid), reporting_open: Boolean(row.reporting_open_mid) }, high: { score_published: Boolean(row.score_published_high), reporting_open: Boolean(row.reporting_open_high) } } });
        });
      }
    );
  });
};
