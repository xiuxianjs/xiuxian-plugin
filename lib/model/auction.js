import { getAppConfig } from "./Config.js";
import { KEY_AUCTION_GROUP_LIST, KEY_AUCTION_OFFICIAL_TASK, keysAction } from "./keys.js";
import { getIoRedis } from "@alemonjs/db";

// src/model/auction.ts
/**
* 星阁系统Redis Key管理器
* 统一管理星阁相关的Redis key，支持多机器人部署和旧数据自动迁移
*/
var AuctionKeyManager = class AuctionKeyManager {
	static instance;
	botId;
	redis = getIoRedis();
	constructor() {
		const { botId } = getAppConfig();
		this.botId = botId ?? "default";
	}
	/**
	* 获取单例实例
	*/
	static getInstance() {
		if (!AuctionKeyManager.instance) AuctionKeyManager.instance = new AuctionKeyManager();
		return AuctionKeyManager.instance;
	}
	/**
	* 获取新版本的key（带botId）
	*/
	getNewKeys() {
		return {
			AUCTION_OFFICIAL_TASK: keysAction.system("auctionofficialtask", this.botId),
			AUCTION_GROUP_LIST: keysAction.system("auctionofficialtask_grouplist", this.botId)
		};
	}
	/**
	* 获取旧版本的key（不带botId）
	*/
	getOldKeys() {
		return {
			AUCTION_OFFICIAL_TASK: KEY_AUCTION_OFFICIAL_TASK,
			AUCTION_GROUP_LIST: KEY_AUCTION_GROUP_LIST
		};
	}
	/**
	* 数据迁移：从旧key迁移数据到新key
	* @param oldKey 旧key
	* @param newKey 新key
	*/
	async migrateData(oldKey, newKey) {
		try {
			const oldData = await this.redis.get(oldKey);
			if (oldData) {
				await this.redis.set(newKey, oldData);
				logger.info(`[星阁系统] 数据迁移成功: ${oldKey} -> ${newKey}`);
			}
		} catch (error) {
			logger.error(`[星阁系统] 数据迁移失败: ${oldKey} -> ${newKey}`, error);
		}
	}
	/**
	* 数据迁移：从旧key迁移集合数据到新key
	* @param oldKey 旧key
	* @param newKey 新key
	*/
	async migrateSetData(oldKey, newKey) {
		try {
			const oldMembers = await this.redis.smembers(oldKey);
			if (oldMembers && oldMembers.length > 0) {
				await this.redis.sadd(newKey, ...oldMembers);
				logger.info(`[星阁系统] 集合数据迁移成功: ${oldKey} -> ${newKey}, 迁移${oldMembers.length}个成员`);
			}
		} catch (error) {
			logger.error(`[星阁系统] 集合数据迁移失败: ${oldKey} -> ${newKey}`, error);
		}
	}
	/**
	* 获取星阁官方任务key，支持自动数据迁移
	*/
	async getAuctionOfficialTaskKey() {
		const newKeys = this.getNewKeys();
		const oldKeys = this.getOldKeys();
		if (!await this.redis.exists(newKeys.AUCTION_OFFICIAL_TASK)) await this.migrateData(oldKeys.AUCTION_OFFICIAL_TASK, newKeys.AUCTION_OFFICIAL_TASK);
		return newKeys.AUCTION_OFFICIAL_TASK;
	}
	/**
	* 获取星阁群组列表key，支持自动数据迁移
	*/
	async getAuctionGroupListKey() {
		const newKeys = this.getNewKeys();
		const oldKeys = this.getOldKeys();
		if (!await this.redis.exists(newKeys.AUCTION_GROUP_LIST)) await this.migrateSetData(oldKeys.AUCTION_GROUP_LIST, newKeys.AUCTION_GROUP_LIST);
		return newKeys.AUCTION_GROUP_LIST;
	}
	/**
	* 检查群是否开启星阁（支持按需数据迁移）
	* @param groupId 群ID
	*/
	async isGroupAuctionEnabled(groupId) {
		const newKeys = this.getNewKeys();
		const oldKeys = this.getOldKeys();
		if (await this.redis.sismember(newKeys.AUCTION_GROUP_LIST, groupId) === 1) return true;
		if (await this.redis.sismember(oldKeys.AUCTION_GROUP_LIST, groupId) === 1) {
			await this.redis.sadd(newKeys.AUCTION_GROUP_LIST, groupId);
			logger.info(`[星阁系统] 按需迁移群数据: ${groupId} 从旧key迁移到新key`);
			return true;
		}
		return false;
	}
	/**
	* 开启群星阁
	* @param groupId 群ID
	*/
	async enableGroupAuction(groupId) {
		const groupListKey = await this.getAuctionGroupListKey();
		await this.redis.sadd(groupListKey, groupId);
	}
	/**
	* 关闭群星阁
	* @param groupId 群ID
	*/
	async disableGroupAuction(groupId) {
		const groupListKey = await this.getAuctionGroupListKey();
		await this.redis.srem(groupListKey, groupId);
	}
};
/**
* 获取星阁key管理器实例
*/
const getAuctionKeyManager = () => AuctionKeyManager.getInstance();

export { AuctionKeyManager, getAuctionKeyManager };