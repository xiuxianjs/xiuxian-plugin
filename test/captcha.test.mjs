import assert from 'node:assert/strict';
import test from 'node:test';
import { generateCaptcha, svgToPngBuffer } from '../lib/model/captcha.js';

test('验证码并发初始化后生成原尺寸 PNG', async () => {
  const samples = Array.from({ length: 4 }, () => generateCaptcha());
  const images = await Promise.all(samples.map(({ svg }) => svgToPngBuffer(svg)));
  for (const image of images) {
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.readUInt32BE(16), 150);
    assert.equal(image.readUInt32BE(20), 50);
  }
});
