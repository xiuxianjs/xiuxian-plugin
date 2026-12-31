import { getAppConfig } from "./model/Config.js";
import "./model/index.js";
import { initPostlog } from "./model/posthog.js";
import { koaRouter } from "./route/panel.js";
import { startAllTasks } from "./task/index.js";

// src/index.ts
var src_default = defineChildren({
	register() {
		return {
			koaRouter,
			panelTitle: "修仙管理"
		};
	},
	onCreated() {
		logger.info("修仙扩展启动");
		initPostlog();
		const value = getAppConfig();
		const task = value?.task === false ? false : true;
		if (value?.open_task === false ? false : task) startAllTasks().catch((error) => {
			logger.error("启动定时任务失败:", error);
		});
	}
});

export { src_default as default };