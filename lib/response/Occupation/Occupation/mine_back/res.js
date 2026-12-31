import "../../../../model/index.js";
import { delDataByKey, setDataJSONStringifyByKey } from "../../../../model/DataControl.js";
import { getPlayerAction } from "../../../../model/common.js";
import { mineJiesuan } from "../../../../model/actions/occupation.js";
import { withLock } from "../../../../model/locks.js";
import mw, { selects } from "../../../mw-captcha.js";
import { keysAction } from "../../../../model/keys.js";

// src/response/Occupation/Occupation/mine_back/res.ts
const regular = /^(#|＃|\/)?结束采矿$/;
const BLOCK_MINUTES = 30;
const MAX_BLOCKS = 24;
function toInt(v, d = 0) {
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : d;
}
function normalizeAction(raw) {
	if (!raw || typeof raw !== "object") return { action: "空闲" };
	const r = raw;
	const action = {
		action: typeof r.action === "string" ? r.action : "空闲",
		mine: toInt(r.mine),
		end_time: toInt(r.end_time),
		time: toInt(r.time),
		start: toInt(r.start),
		duration: toInt(r.duration),
		is_jiesuan: toInt(r.is_jiesuan),
		plant: toInt(r.plant),
		shutup: toInt(r.shutup),
		working: toInt(r.working),
		power_up: toInt(r.power_up),
		Place_action: toInt(r.Place_action),
		group_id: typeof r.group_id === "string" ? r.group_id : void 0
	};
	if (!action.end_time) delete action.end_time;
	if (!action.time) delete action.time;
	if (!action.start) delete action.start;
	if (!action.duration) delete action.duration;
	return action;
}
function calcEffectiveMinutes(act, now) {
	let startMs;
	let durationMs;
	if (act.end_time && act.time) {
		durationMs = act.time;
		startMs = act.end_time - act.time;
	} else if (act.start && act.duration) {
		startMs = act.start;
		durationMs = act.duration;
	}
	if (!startMs || !durationMs) return 0;
	const elapsed = startMs + durationMs > now ? Math.max(0, now - startMs) : durationMs;
	const minutes = Math.floor(elapsed / 6e4);
	if (minutes < BLOCK_MINUTES) return 0;
	return Math.min(MAX_BLOCKS, Math.floor(minutes / BLOCK_MINUTES)) * BLOCK_MINUTES;
}
const res = onResponse(selects, async (e) => {
	const lockKey = `mine_settlement_${e.UserId}`;
	if (!(await withLock(lockKey, async () => {
		const raw = await getPlayerAction(e.UserId);
		const action = normalizeAction(raw);
		if (action.action === "空闲") return false;
		if (action.mine === 1) return false;
		if (action.is_jiesuan === 1) return false;
		const minutes = calcEffectiveMinutes(action, Date.now());
		if (e.name === "message.create") await mineJiesuan(e.UserId, minutes, e.ChannelId);
		else await mineJiesuan(e.UserId, minutes);
		const updatedAction = {
			...raw,
			is_jiesuan: 1
		};
		await setDataJSONStringifyByKey(keysAction.action(e.UserId), updatedAction);
		setTimeout(() => {
			delDataByKey(keysAction.action(e.UserId));
		}, 1e3);
		return false;
	}, {
		timeout: 5e3,
		maxRetries: 0
	})).success) return false;
	return false;
});
var res_default = onResponse(selects, [mw.current, res.current]);

export { res_default as default, regular };