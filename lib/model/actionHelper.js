import { getJSON, setValue, userKey } from "./utils/redisHelper.js";

// src/model/actionHelper.ts
function actionRedisKey(userId, suffix = "action") {
	return userKey(userId, suffix);
}
function readAction(userId) {
	return getJSON(actionRedisKey(userId));
}
function readActionWithSuffix(userId, suffix) {
	return getJSON(actionRedisKey(userId, suffix));
}
async function writeAction(userId, record) {
	await setValue(actionRedisKey(userId), record);
}
function isActionRunning(record, now = Date.now()) {
	if (!record) return false;
	return now <= record.end_time;
}
function startAction(userId, name, durationMs, flags) {
	return startActionWithSuffix(userId, "action", name, durationMs, flags);
}
async function startActionWithSuffix(userId, suffix, name, durationMs, flags) {
	const record = {
		action: name,
		end_time: Date.now() + durationMs,
		time: durationMs,
		...flags
	};
	await setValue(actionRedisKey(userId, suffix), record);
	return record;
}
function normalizeBiguanMinutes(raw) {
	const DEFAULT_MIN = 30;
	const STEP = 30;
	const MAX_MULTIPLIER = 240;
	if (!raw || Number.isNaN(raw)) return DEFAULT_MIN;
	let m = Math.max(raw, DEFAULT_MIN);
	for (let i = MAX_MULTIPLIER; i > 0; i--) if (m >= STEP * i) {
		m = STEP * i;
		break;
	}
	return m;
}
function normalizeDurationMinutes(raw, step, loops, min) {
	const parsed = typeof raw === "string" ? parseInt(raw, 10) : Number(raw);
	if (Number.isNaN(parsed)) return min;
	let m = parsed;
	const max = step * loops;
	if (m > max) m = max;
	for (let i = loops; i > 0; i--) if (m >= step * i) {
		m = step * i;
		break;
	}
	if (m < min) m = min;
	return m;
}
function remainingMs(record, now = Date.now()) {
	return Math.max(0, record.end_time - now);
}
function formatRemaining(ms) {
	return `${Math.floor(ms / 36e5)}时${Math.floor(ms % 36e5 / 6e4)}分${Math.floor(ms % 6e4 / 1e3)}秒`;
}
async function updateAction(userId, updater) {
	const next = updater(await readAction(userId));
	if (next) await writeAction(userId, next);
	return next;
}
async function updateActionWithSuffix(userId, suffix, updater) {
	const next = updater(await readActionWithSuffix(userId, suffix));
	if (next) await setValue(actionRedisKey(userId, suffix), next);
	return next;
}
function stopAction(userId, extra = {}) {
	return updateAction(userId, (prev) => {
		if (!prev) return null;
		return {
			...prev,
			action: "空闲",
			end_time: Date.now(),
			shutup: "1",
			working: "1",
			power_up: "1",
			Place_action: "1",
			Place_actionplus: "1",
			plant: "1",
			mine: "1",
			mojie: "1",
			xijie: "1",
			...extra
		};
	});
}
function stopActionWithSuffix(userId, suffix, extra = {}) {
	return updateActionWithSuffix(userId, suffix, (prev) => {
		if (!prev) return null;
		return {
			...prev,
			end_time: Date.now(),
			...extra
		};
	});
}

export { actionRedisKey, formatRemaining, isActionRunning, normalizeBiguanMinutes, normalizeDurationMinutes, readAction, readActionWithSuffix, remainingMs, startAction, startActionWithSuffix, stopAction, stopActionWithSuffix, updateAction, updateActionWithSuffix, writeAction };