const mysql = require("mysql2");
const root = require("../config-cors.js");
const success = require("../response/success.js");
const error = require("../response/error.js");
const empty = require("../response/empty.js");

const db = mysql.createPool(root());

module.exports = function (req, res) {
  const idCard = String(req.params.id_card || "").replace(/\D/g, "");
  const year = Number(req.query.academic_year || 2570);
  if (idCard.length !== 13) return error(res, "เลขประจำตัวประชาชนไม่ถูกต้อง");
  db.query("SELECT * FROM register_special_settings WHERE id = 1 AND academic_year = ? LIMIT 1", [year], (settingsErr, settingsRows) => {
    if (settingsErr) return error(res, settingsErr);
    const row = settingsRows[0] || {};
    const levels = {
      mid: { score_published: Boolean(row.score_published_mid ?? row.score_published), reporting_open: Boolean(row.reporting_open_mid ?? row.reporting_open) },
      high: { score_published: Boolean(row.score_published_high ?? row.score_published), reporting_open: Boolean(row.reporting_open_high ?? row.reporting_open) },
    };
    const find = (part, done) => db.query(`SELECT id, id_card, fullname, program, exam_no, score_match, score_thai, score_science, score_english, score_total, rank_no, result, reserve_no, report_status, reported_at, withdrawn_at, appointment_date FROM register_special_score_${part} WHERE id_card = ? LIMIT 1`, [idCard], (err, rows) => done(err, rows && rows[0] ? { ...rows[0], part, level: part === "mid" ? "ม.1" : "ม.4" } : null));
    const finish = (part, data) => {
      if (!levels[part].score_published) return error(res, `ยังไม่เปิดประกาศผลคะแนนระดับ ${part === "mid" ? "ม.1" : "ม.4"}`);
      return success(res, { ...data, academic_year: year, reporting_open: levels[part].reporting_open, score_published: true, level_settings: levels[part] });
    };
    find("mid", (midErr, midData) => {
      if (midErr) return error(res, midErr);
      if (midData) return finish("mid", midData);
      find("high", (highErr, highData) => {
        if (highErr) return error(res, highErr);
        if (!highData) return empty(res);
        return finish("high", highData);
      });
    });
  });
};
