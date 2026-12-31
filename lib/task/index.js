import { getConfig } from "../model/Config.js";
import { ExchangeTask } from "./clear/ExchangeTask.js";
import { ForumTask } from "./clear/ForumTask.js";
import { Shoptask } from "./update/Shoptask.js";
import { ShopGradetask } from "./update/ShopGradetask.js";
import { AuctionofficialTask } from "./AuctionofficialTask.js";
import { TiandibangTask } from "./ranking/Tiandibang.js";
import "../model/index.js";
import { TaskMap } from "../model/task.js";
import { ActionsTask } from "./actions/actionsTask.js";
import { PushMessageTask } from "./pushMessageTask.js";
import { scheduleJob } from "node-schedule";

// src/task/index.ts
const taskFunctions = {
	PushMessageTask,
	ActionsTask,
	ShopTask: Shoptask,
	ExchangeTask,
	AuctionofficialTask,
	ForumTask,
	ShopGradetask,
	TiandibangTask
};
const stopTask = (taskName) => {
	const job = TaskMap.get(taskName);
	try {
		if (job) {
			job.cancel();
			TaskMap.delete(taskName);
			logger.debug(`任务 ${taskName} 已停止`);
			return true;
		}
		return false;
	} catch (error) {
		logger.error(`停止任务 ${taskName} 失败:`, error);
		return false;
	}
};
const stopAllTasks = () => {
	const stoppedTasks = [];
	for (const [taskName, job] of TaskMap.entries()) try {
		job.cancel();
		stoppedTasks.push(taskName);
	} catch (error) {
		logger.error(`停止任务 ${taskName} 失败:`, error);
	}
	TaskMap.clear();
	logger.debug(`已停止所有任务: ${stoppedTasks.join(", ")}`);
	return stoppedTasks;
};
const startSingleTask = async (taskName) => {
	try {
		if (TaskMap.has(taskName)) {
			logger.warn(`任务 ${taskName} 已经在运行中`);
			return {
				success: false,
				message: `任务 ${taskName} 已经在运行中`
			};
		}
		logger.debug(`开始启动任务: ${taskName}`);
		const taskConfig = (await getConfig("", "xiuxian"))?.task;
		if (!taskConfig?.[taskName]) {
			logger.warn(`任务 ${taskName} 配置不存在`);
			return;
		}
		const taskFunction = taskFunctions[taskName];
		if (!taskFunction) {
			logger.warn(`任务 ${taskName} 函数不存在`);
			return;
		}
		const newJob = scheduleJob(taskConfig[taskName], taskFunction);
		TaskMap.set(taskName, newJob);
		logger.debug(`任务 ${taskName} 启动完成`);
		return {
			success: true,
			message: `任务 ${taskName} 启动成功`
		};
	} catch (error) {
		logger.error(`启动任务 ${taskName} 失败:`, error);
		return {
			success: false,
			message: `启动任务 ${taskName} 失败: ${error}`
		};
	}
};
const startAllTasks = async () => {
	try {
		const taskConfig = (await getConfig("", "xiuxian"))?.task;
		if (!taskConfig) throw new Error("任务配置不存在");
		const startedTasks = [];
		const failedTasks = [];
		for (const [taskName] of Object.entries(taskConfig)) if (!TaskMap.has(taskName)) {
			if ((await startSingleTask(taskName))?.success) startedTasks.push(taskName);
			else failedTasks.push(taskName);
		}
		return {
			success: true,
			message: `启动完成。成功: ${startedTasks.length}个, 失败: ${failedTasks.length}个`,
			data: {
				startedTasks,
				failedTasks
			}
		};
	} catch (error) {
		logger.error("启动所有定时任务失败:", error);
		return {
			success: false,
			message: `启动所有任务失败: ${error}`
		};
	}
};
const restartTask = async (taskName) => {
	try {
		logger.debug(`开始重启任务: ${taskName}`);
		stopTask(taskName);
		return (await startSingleTask(taskName))?.success;
	} catch (error) {
		logger.error(`重启任务 ${taskName} 失败:`, error);
		return false;
	}
};
const restartAllTasks = async () => {
	try {
		logger.debug("开始重启所有定时任务...");
		stopAllTasks();
		return (await startAllTasks()).success;
	} catch (error) {
		logger.error("重启所有定时任务失败:", error);
		return false;
	}
};

export { restartAllTasks, restartTask, startAllTasks, startSingleTask, stopAllTasks, stopTask };