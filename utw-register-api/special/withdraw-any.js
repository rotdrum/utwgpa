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
    const levels = { mid: { score_published: Boolean(row.score_published_mid ?? row.score_published), reporting_open: Boolean(row.reporting_open_mid ?? row.reporting_open) }, high: { score_published: Boolean(row.score_published_high ?? row.score_published), reporting_open: Boolean(row.reporting_open_high ?? row.reporting_open) } };
    const locate = part => new Promise((resolve, reject) => db.query(`SELECT id, id_card, fullname, program, exam_no, score_match, score_thai, score_science, score_english, score_total, rank_no, reserve_no, result, report_status, reported_at, withdrawn_at, appointment_date FROM register_special_score_${part} WHERE id_card = ? LIMIT 1`, [idCard], (err, rows) => err ? reject(err) : resolve(rows && rows[0] ? { ...rows[0], part } : null)));
    Promise.all([locate("mid"), locate("high")]).then(rows => {
      const found = rows.find(Boolean);
      if (!found) return empty(res);
      const level = levels[found.part];
      if (!level.score_published || !level.reporting_open) return error(res, `ยังไม่เปิดระบบรายงานตัวระดับ ${found.part === "mid" ? "ม.1" : "ม.4"}`);
      if (!['pass', 'reserve'].includes(found.result) || found.report_status !== 'pending') return empty(res);
      db.query(`UPDATE register_special_score_${found.part} SET report_status = 'unaccept', withdrawn_at = NOW() WHERE id_card = ? AND result IN ('pass', 'reserve') AND report_status = 'pending'`, [idCard], (updateErr, result) => {
        if (updateErr) return error(res, updateErr);
        if (!result.affectedRows) return empty(res);
        db.query(`SELECT id, id_card, fullname, program, exam_no, score_match, score_thai, score_science, score_english, score_total, rank_no, reserve_no, result, report_status, reported_at, withdrawn_at, appointment_date FROM register_special_score_${found.part} WHERE id_card = ? LIMIT 1`, [idCard], (selectErr, rowsAfter) => selectErr ? error(res, selectErr) : success(res, { ...rowsAfter[0], part: found.part, level: found.part === 'mid' ? 'ม.1' : 'ม.4' }));
      });
    }).catch(err => error(res, err));
  });
};
