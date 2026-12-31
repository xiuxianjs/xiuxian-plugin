import { defaultsDeep } from "lodash-es";

// src/model/database/versionManage.ts
/**
* 更安全的解析，并且填充默认值
*/
function parseWithDefaults(jsonStr, defaults) {
	let data = {};
	try {
		data = JSON.parse(jsonStr);
	} catch (e) {
		logger.warn("解析数据失败", jsonStr, e);
		return defaults;
	}
	return defaultsDeep(data, defaults);
}
/**
* 迁移数据到新版本
*/
function migrate(jsonStr, defaults, callbacks) {
	const oldData = parseWithDefaults(jsonStr, defaults);
	const version = oldData.version ?? 0;
	let curData = oldData;
	for (let v = version;; v++) {
		const callback = callbacks[v];
		if (!callback) break;
		curData = callback(curData);
	}
	return curData;
}

export { migrate, parseWithDefaults };