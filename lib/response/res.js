import "../model/index.js";
import { getAppConfig } from "../model/Config.js";
import { generateCaptcha, svgToPngBuffer, verifyCaptcha } from "../model/captcha.js";
import { baseKey, keys } from "../model/keys.js";
import { selects } from "./mw-captcha.js";
import { MAX_CAPTCHA_TRIES, captchaTries, op, replyCount } from "./config.js";
import { Image, Mention, Text, useMessage } from "alemonjs";
import { getIoRedis } from "@alemonjs/db";
import dayjs from "dayjs";

// src/response/res.ts
const regular = /^[a-zA-Z0-9]{1,9}$/;
var res_default = onResponse(selects, async (event) => {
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
	if (await redis.exists(keys.captcha(userId))) {
		const text = event.MessageText?.trim();
		if (!/^[a-zA-Z0-9]{1,9}$/.test(text)) {
			logger.debug(`用户 ${userId} 输入的消息不符合验证码格式`);
			return;
		}
		if (await verifyCaptcha(userId, text)) {
			message.send(format(Text("验证码正确！"), Mention(userId)));
			await redis.del(keys.captcha(userId));
			await redis.del(keys.mute(userId));
			captchaTries[userId] = 0;
			await redis.setex(op(userId), 21600, "1");
			for (let i = 1; i <= 3; i++) {
				const checkHour = now.subtract(i, "hour").format("YYYYMMDDHH");
				const pastHourKey = `${baseKey}:op:${userId}:${checkHour}`;
				await redis.del(pastHourKey);
			}
			await redis.setex(`${baseKey}:captcha_passed:${userId}`, 3600, "1");
			return true;
		} else {
			captchaTries[userId] = (captchaTries[userId] || 0) + 1;
			if (captchaTries[userId] >= 6) {
				message.send(format(Text("错误次数过多，你已被临时禁言6小时！"), Mention(userId)));
				await redis.setex(keys.mute(userId), 21600, "1");
				await redis.del(keys.captcha(userId));
				captchaTries[userId] = 0;
			} else {
				const { svg, text } = generateCaptcha();
				await redis.setex(keys.captcha(userId), 21600, text.toLowerCase());
				const img = await svgToPngBuffer(svg);
				message.send(format(Image(img), Mention(userId)));
			}
		}
	}
});

export { res_default as default, regular };