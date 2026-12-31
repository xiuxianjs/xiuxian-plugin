import "../model/index.js";
import { getAppConfig } from "../model/Config.js";
import { generateCaptcha, svgToPngBuffer } from "../model/captcha.js";
import { baseKey, keys } from "../model/keys.js";
import { MAX_COUNT, MIN_COUNT, isNight, replyCount } from "./config.js";
import { setIds } from "../model/MessageSystem.js";
import { Image, Mention, Text, useMessage } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";
import dayjs from "dayjs";

// src/response/mw-captcha.ts
const selects = onSelects([
	"message.create",
	"private.message.create",
	"private.interaction.create",
	"interaction.create"
]);
const mw = onResponse(selects, async (event) => {
	setIds({
		uid: event.UserId,
		cid: event.ChannelId
	});
	if (getAppConfig()?.close_captcha) return true;
	const userId = event.UserId;
	const redis = getIoRedis();
	if (await redis.exists(keys.player(userId)) === 0) return true;
	const [message] = useMessage(event);
	const now = dayjs();
	const muteTtl = await redis.ttl(keys.mute(userId));
	if (muteTtl > 0) {
		const unlockTime = dayjs().add(muteTtl, "second").format("YYYY-MM-DD HH:mm:ss");
		const count = replyCount[userId] || 0;
		if (count < 2) {
			message.send(format(Text(`你的修仙功能已被禁言，限制将于${unlockTime}解除。`)));
			replyCount[userId] = count + 1;
		}
		return;
	}
	if (await redis.exists(keys.captcha(userId))) return;
	let count = 0;
	for (let i = 1; i <= 3; i++) {
		const checkHour = now.subtract(i, "hour").format("YYYYMMDDHH");
		const key = `${baseKey}:op:${userId}:${checkHour}`;
		const c = await redis.get(key);
		if (c && parseInt(c) >= 10) count += parseInt(c);
	}
	const hour = now.hour();
	const countLimit = isNight(hour) ? 90 : 120;
	if (count > countLimit) {
		if (!await redis.exists(`${"xiuxian@1.3.0"}:captcha_passed:${userId}`)) {
			const { svg, text } = generateCaptcha();
			await redis.setex(keys.captcha(userId), 21600, text.toLowerCase());
			const img = await svgToPngBuffer(svg);
			message.send(format(Image(img), Mention(userId)));
			return;
		}
	}
	const hourKey = `${baseKey}:op:${userId}:${now.format("YYYYMMDDHH")}`;
	const opCount = await redis.incr(hourKey);
	if (opCount === 1) await redis.expire(hourKey, 14400);
	logger.debug(`用户 ${userId} 当前操作次数: ${opCount}`);
	return true;
});

export { mw as default, selects };