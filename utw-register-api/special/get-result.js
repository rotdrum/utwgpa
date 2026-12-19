const mysql = require("mysql2");
const root = require("../config-cors.js");
const success = require("../response/success.js");
const error = require("../response/error.js");
const empty = require("../response/empty.js");

const db = mysql.createPool(root());
const parts = new Set(["mid", "high"]);

module.exports = function (req, res) {
  const part = req.params.part;
  const idCard = String(req.params.id_card || "").replace(/\D/g, "");
  const year = Number(req.query.academic_year || 2570);
  if (!parts.has(part) || idCard.length !== 13) return error(res, "ข้อมูลผู้สมัครไม่ถูกต้อง");
  db.query("SELECT * FROM register_special_settings WHERE id = 1 AND academic_year = ? LIMIT 1", [year], (settingsErr, settingsRows) => {
    if (settingsErr) return error(res, settingsErr);
    const settings = settingsRows[0] || {};
    const levelSettings = { score_published: Boolean(settings[part === 'mid' ? 'score_published_mid' : 'score_published_high'] ?? settings.score_published), reporting_open: Boolean(settings[part === 'mid' ? 'reporting_open_mid' : 'reporting_open_high'] ?? settings.reporting_open) };
    if (!levelSettings.score_published) return error(res, `ยังไม่เปิดประกาศผลคะแนนระดับ ${part === 'mid' ? 'ม.1' : 'ม.4'}`);
    db.query(`SELECT id, id_card, fullname, program, exam_no, score_match, score_thai, score_science, score_english, score_total, rank_no, result, reserve_no, report_status, reported_at, withdrawn_at, appointment_date FROM register_special_score_${part} WHERE id_card = ? LIMIT 1`, [idCard], (scoreErr, rows) => {
      if (scoreErr) return error(res, scoreErr);
      if (!rows[0]) return empty(res);
      return success(res, { ...rows[0], part, level: part === 'mid' ? 'ม.1' : 'ม.4', academic_year: year, reporting_open: levelSettings.reporting_open, score_published: true, level_settings: levelSettings });
    });
  });
};
