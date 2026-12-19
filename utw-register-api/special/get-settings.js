const mysql = require("mysql2");
const root = require("../config-cors.js");
const success = require("../response/success.js");
const error = require("../response/error.js");

const db = mysql.createPool(root());

module.exports = function (req, res) {
  const year = Number(req.query.academic_year || 2570);
  db.query(
    "SELECT id, academic_year, score_published, reporting_open, score_published_mid, score_published_high, reporting_open_mid, reporting_open_high, updated_at FROM register_special_settings WHERE id = 1 AND academic_year = ? LIMIT 1",
    [year],
    (err, rows) => {
      if (err) return error(res, err);
      if (!rows[0]) return success(res, { academic_year: year, score_published: false, reporting_open: false, levels: { mid: { score_published: false, reporting_open: false }, high: { score_published: false, reporting_open: false } } });
      const row = rows[0];
      const mid = { score_published: Boolean(row.score_published_mid ?? row.score_published), reporting_open: Boolean(row.reporting_open_mid ?? row.reporting_open) };
      const high = { score_published: Boolean(row.score_published_high ?? row.score_published), reporting_open: Boolean(row.reporting_open_high ?? row.reporting_open) };
      return success(res, {
        ...row,
        score_published: mid.score_published || high.score_published,
        reporting_open: mid.reporting_open || high.reporting_open,
        score_published_mid: mid.score_published,
        score_published_high: high.score_published,
        reporting_open_mid: mid.reporting_open,
        reporting_open_high: high.reporting_open,
        levels: { mid, high },
      });
    }
  );
};
