import { keys } from "./keys.js";
import { createRequire } from "node:module";
import { getIoRedis } from "@alemonjs/db";
import svgCaptcha from "svg-captcha";
import { readFile } from "node:fs/promises";
import { Resvg, initWasm } from "@resvg/resvg-wasm";

// src/model/captcha.ts
function generateCaptcha() {
	const captcha = svgCaptcha.create({
		size: 4,
		noise: 2,
		color: true,
		background: "#ccddff"
	});
	return {
		svg: captcha.data,
		text: captcha.text
	};
}
let ready;
async function svgToPngBuffer(svgString) {
	ready ??= initWasm(readFile(createRequire(import.meta.url).resolve("@resvg/resvg-wasm/index_bg.wasm")));
	await ready;
	const renderer = new Resvg(svgString);
	try {
		const image = renderer.render();
		try {
			return Buffer.from(image.asPng());
		} finally {
			image.free();
		}
	} finally {
		renderer.free();
	}
}
async function verifyCaptcha(userId, input) {
	const redis = getIoRedis();
	const answer = await redis.get(keys.captcha(userId));
	if (!answer) return false;
	if ((input || "").trim().toLowerCase() === answer) {
		await redis.del(keys.captcha(userId));
		return true;
	}
	return false;
}

export { generateCaptcha, svgToPngBuffer, verifyCaptcha };