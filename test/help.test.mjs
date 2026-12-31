import assert from 'node:assert/strict';
import test from 'node:test';
import { closeRenderers, renderComponentIsHtmlToBuffer } from 'jsxp';
import Help from '../lib/resources/html/help.js';

test('帮助卡通过默认渲染器输出 WebP', async t => {
  t.after(() => closeRenderers());
  const image = await renderComponentIsHtmlToBuffer(Help, { helpData: [{ group: '修仙', list: [{ title: '修仙帮助', desc: '查看指令' }] }], page: 1, total: 1, pageSize: 1 });
  assert.ok(Buffer.isBuffer(image) && image.length > 100);
  assert.equal(image.toString('ascii', 0, 4), 'RIFF');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
});
