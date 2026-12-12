function caiDatDongBoDeToan7() {
  kiemTraQuyenGiaoVien_();
  if (!ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === 'dongBoDeToan7')) {
    ScriptApp.newTrigger('dongBoDeToan7').timeBased().everyMinutes(5).create();
  }
  dongBoDeToan7();
}

function dongBoDeToan7() {
  // Installable triggers run as their creator. Keep the same owner restriction as the bank.
  if (Session.getEffectiveUser().getEmail().toLowerCase() !== GIAO_VIEN_CHU_SO_HUU) {
    throw new Error('Chỉ giáo viên phụ trách được đồng bộ đề thi.');
  }
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('EXAM_BANK_KEY');
  if (!/^[a-f0-9]{64}$/.test(key || '')) throw new Error('Thiếu khóa đồng bộ đề thi.');
  const trang = bangNganHang_().getSheetByName(TEN_TRANG_NGAN_HANG);
  const soDong = trang.getLastRow() - 1;
  if (soDong < 1) return;
  const daGui = props.getProperties();
  const rows = trang.getRange(2, 1, soDong, SO_COT).getValues();
  const loi = [];
  for (const row of rows) {
    const [id, capNhat, , loai, , trangThai] = row;
    const cacheKey = 'EXAM_SYNC_' + id;
    if (loai !== 'Đề thi' || !['Đã duyệt', TRANG_THAI_THUNG_RAC].includes(trangThai) || daGui[cacheKey] === capNhat) continue;
    try {
      const muc = JSON.parse(row.slice(TIEU_DE_NGAN_HANG.length).join(''));
      if (muc.trangThai === TRANG_THAI_THUNG_RAC && muc.trangThaiTruocKhiXoa !== 'Đã duyệt') continue;
      const response = UrlFetchApp.fetch('https://toanthayphuc.com/api/exam-bank/sync', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + key },
        payload: JSON.stringify(muc),
        muteHttpExceptions: true
      });
      if (response.getResponseCode() !== 200) throw new Error('HTTP ' + response.getResponseCode());
      props.setProperty(cacheKey, capNhat);
    } catch (error) {
      loi.push(id + ' (' + error.message + ')');
    }
  }
  if (loi.length) throw new Error('Chưa đồng bộ được đề: ' + loi.join(', '));
}
