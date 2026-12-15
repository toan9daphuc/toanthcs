import test from 'node:test';
import assert from 'node:assert/strict';
import { answer } from '../public/free-tutor.mjs';
import topics from '../public/topics.mjs';

test('Free tutor matches Vietnamese topics locally with or without accents', () => {
  assert.equal(topics.length, 138);
  assert.match(answer('Số nguyên tố là gì?'), /Toán 6 · Số nguyên tố/);
  assert.match(answer('Đường trung bình của tam giác là gì?'), /Toán 8 · Đường trung bình/);
  assert.match(answer('Cộng hai phân số thế nào?'), /quy đồng/);
  assert.match(answer('Goc noi tiep la gi?'), /một nửa/);
  assert.match(answer('Thể tích hình trụ'), /πr²h/);
  assert.match(answer('Thời tiết hôm nay'), /chưa giải được/);
});
test('Free tutor solves supported expressions and checks invalid input', () => {
  assert.match(answer('2/3 + 1/4'), /11\/12/);
  assert.match(answer('1/2 ÷ 3/4'), /2\/3/);
  assert.match(answer('1/0 + 2'), /chia cho 0/);
  assert.match(answer('Giải phương trình 2x + 5 = 17'), /x = 6/);
  assert.match(answer('x² − 5x + 6 = 0'), / = 3\n.* = 2$/);
  assert.match(answer('x² + 1 = 0'), /không có nghiệm thực/);
  assert.match(answer('x² - 2x + 1 = 0'), /nghiệm kép/);
  assert.match(answer('x + 1 = x'), /vô nghiệm/);
  assert.match(answer('2x3=5'), /chưa giải được/);
});
