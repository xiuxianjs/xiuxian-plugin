import { getAppConfig } from "./model/Config.js";
import "./model/index.js";
import { initPostlog } from "./model/posthog.js";
import { initDefaultAdmin } from "./route/core/auth.js";
import { startAllTasks } from "./task/index.js";

// src/index.ts
var src_default = defineChildren({ onCreated() {
	logger.info("修仙扩展启动");
	initPostlog();
	initDefaultAdmin().catch((error) => {
		logger.error("初始化默认管理员失败:", error);
	});
	const value = getAppConfig();
	const task = value?.task === false ? false : true;
	if (value?.open_task === false ? false : task) startAllTasks().catch((error) => {
		logger.error("启动定时任务失败:", error);
	});
} });

export { src_default as default };