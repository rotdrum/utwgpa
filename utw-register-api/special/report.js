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
    const scorePublished = Boolean(settings[part === 'mid' ? 'score_published_mid' : 'score_published_high'] ?? settings.score_published);
    const reportingOpen = Boolean(settings[part === 'mid' ? 'reporting_open_mid' : 'reporting_open_high'] ?? settings.reporting_open);
    if (!scorePublished || !reportingOpen) return error(res, `ยังไม่เปิดระบบรายงานตัวระดับ ${part === 'mid' ? 'ม.1' : 'ม.4'}`);
    db.query(`UPDATE register_special_score_${part} SET report_status = 'accept', reported_at = NOW() WHERE id_card = ? AND result IN ('pass', 'reserve') AND report_status = 'pending'`, [idCard], (updateErr, result) => {
      if (updateErr) return error(res, updateErr);
      if (!result.affectedRows) return empty(res);
        db.query(`SELECT id, id_card, fullname, program, exam_no, score_match, score_thai, score_science, score_english, score_total, rank_no, reserve_no, result, report_status, reported_at, appointment_date FROM register_special_score_${part} WHERE id_card = ? LIMIT 1`, [idCard], (selectErr, rows) => {
        if (selectErr) return error(res, selectErr);
        return success(res, rows[0]);
      });
    });
  });
};
