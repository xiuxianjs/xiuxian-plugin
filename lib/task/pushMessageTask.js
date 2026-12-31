import { keys } from "../model/keys.js";
import { getAppConfig } from "../model/Config.js";
import { redis } from "../model/api.js";
import "../model/index.js";
import { clearOldMessages, getIdsByBotId, getLastRunTime, getRecentMessages, setIds, setLastRunTime } from "../model/MessageSystem.js";
import { sendToChannel, sendToUser } from "alemonjs";
import dayjs from "dayjs";

// src/task/pushMessageTask.ts
/**
* 推送消息任务。每分钟执行一次。
* - 动态调整读取窗口，防止定时任务漂移漏消息
* - 推送成功后才记录为已推送
*/
const PushMessageTask = async () => {
	const now = dayjs();
	let windowMinutes = 5;
	try {
		await clearOldMessages();
		const lastRunStr = await getLastRunTime();
		if (lastRunStr) {
			const lastRun = dayjs(Number(lastRunStr));
			windowMinutes = Math.max(3, Math.min(30, Math.ceil(now.diff(lastRun, "minute", true))));
		}
		const { cids, uids, mids } = await getIdsByBotId();
		const isMe = (item) => !mids.has(item.id) && (cids.has(item.cid) || uids.has(item.uid));
		const messages = (await getRecentMessages(windowMinutes)).filter(isMe);
		if (messages.length) for (const item of messages) try {
			const isGroup = !!item.cid;
			if (getAppConfig()?.close_proactive_message ?? false) {
				const id = String(item.uid);
				if (!id) continue;
				const data = JSON.parse(item.data);
				redis.lpush(keys.proactiveMessageLog(id), JSON.stringify({
					message: data,
					timestamp: Date.now()
				}));
				continue;
			}
			if (isGroup) {
				const id = String(item.cid);
				const data = JSON.parse(item.data);
				sendToChannel(id, data);
			} else {
				const id = String(item.uid);
				const data = JSON.parse(item.data);
				sendToUser(id, data);
			}
			setIds({ mid: item.id });
		} catch (err) {
			logger.error(`推送单条消息失败: ${item.id}`, err);
		}
		setLastRunTime();
	} catch (error) {
		logger.error(error);
	}
};

export { PushMessageTask };