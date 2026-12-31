import { MESSAGE_TYPE_MAP, PRIORITY_MAP, STATUS_MAP } from "./constants.js";

// src/response/User/UserAction/messageShow/helpers.ts
/**
* 获取消息类型显示名称
*/
const getMessageTypeName = (type) => {
	return MESSAGE_TYPE_MAP[type] || "未知类型";
};
/**
* 获取优先级显示名称
*/
const getPriorityName = (priority) => {
	return PRIORITY_MAP[priority] || "普通";
};
/**
* 获取状态显示名称
*/
const getStatusName = (status) => {
	return STATUS_MAP[status] || "未知";
};
/**
* 格式化消息内容（截断过长内容）
*/
const formatMessageContent = (content, maxLength = 50) => {
	return content.length > maxLength ? content.substring(0, maxLength) + "..." : content;
};
/**
* 格式化时间显示
*/
const formatCreateTime = (timestamp) => {
	return new Date(timestamp).toLocaleString("zh-CN");
};
/**
* 准备图片数据
*/
const prepareImageData = (userId, stats, messages, pagination) => {
	return {
		userId,
		stats: {
			total: stats.total,
			unread: stats.unread,
			read: stats.read
		},
		messages: messages.map((msg) => ({
			id: msg.id,
			title: msg.title,
			content: formatMessageContent(msg.content),
			type: getMessageTypeName(msg.type),
			priority: getPriorityName(msg.priority),
			status: getStatusName(msg.status),
			createTime: formatCreateTime(msg.createTime),
			sender: msg.senderName || "系统"
		})),
		pagination: {
			current: pagination.page,
			total: pagination.totalPages,
			totalMessages: pagination.total
		}
	};
};

export { formatCreateTime, formatMessageContent, getMessageTypeName, getPriorityName, getStatusName, prepareImageData };