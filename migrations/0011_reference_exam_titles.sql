UPDATE exams SET title = CASE id
  WHEN 'kntt7-gk1' THEN 'Đề tham khảo giữa kỳ I · Toán 7'
  WHEN 'kntt7-ck1' THEN 'Đề tham khảo cuối kỳ I · Toán 7'
  WHEN 'kntt7-gk2' THEN 'Đề tham khảo giữa kỳ II · Toán 7'
  WHEN 'kntt7-ck2' THEN 'Đề tham khảo cuối kỳ II · Toán 7'
END
WHERE paper_notes IS NOT NULL AND id IN ('kntt7-gk1', 'kntt7-ck1', 'kntt7-gk2', 'kntt7-ck2');
