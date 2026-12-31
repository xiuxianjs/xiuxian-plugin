import "./index.js";
import { getDataByKey } from "./DataControl.js";
import { shijianc } from "./common.js";
import { keysAction } from "./keys.js";

// src/model/ass.ts
/**
* 判断宗门是否需要维护
* @param ass 宗门对象
* @returns true or false
*/
function isNotMaintenance(ass) {
	const nowTime = (/* @__PURE__ */ new Date()).getTime();
	if (ass.维护时间 > nowTime - 6048e5) return false;
	return true;
}
/**
* 判断对象是否不为undefined且不为null
* @param obj 对象
* @returns obj==null/undefined,return false,other return true
*/
function notUndAndNull(obj) {
	if (obj === void 0 || obj === null) return false;
	return true;
}
function sortBy(field) {
	return function(b, a) {
		return a[field] - b[field];
	};
}
async function getLastsignAsso(userId) {
	const time = await getDataByKey(keysAction.lastSignAssoTime(userId));
	if (time !== null) return shijianc(parseInt(time));
	return false;
}

export { getLastsignAsso, isNotMaintenance, notUndAndNull, sortBy };