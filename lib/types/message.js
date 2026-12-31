// src/types/message.ts
let MessageStatus = /* @__PURE__ */ function(MessageStatus) {
	MessageStatus[MessageStatus["UNREAD"] = 0] = "UNREAD";
	MessageStatus[MessageStatus["READ"] = 1] = "READ";
	MessageStatus[MessageStatus["DELETED"] = 2] = "DELETED";
	return MessageStatus;
}({});
let MessageType = /* @__PURE__ */ function(MessageType) {
	MessageType["SYSTEM"] = "system";
	MessageType["ANNOUNCEMENT"] = "announcement";
	MessageType["REWARD"] = "reward";
	MessageType["ACTIVITY"] = "activity";
	MessageType["PERSONAL"] = "personal";
	return MessageType;
}({});
let MessagePriority = /* @__PURE__ */ function(MessagePriority) {
	MessagePriority[MessagePriority["LOW"] = 1] = "LOW";
	MessagePriority[MessagePriority["NORMAL"] = 2] = "NORMAL";
	MessagePriority[MessagePriority["HIGH"] = 3] = "HIGH";
	MessagePriority[MessagePriority["URGENT"] = 4] = "URGENT";
	return MessagePriority;
}({});

export { MessagePriority, MessageStatus, MessageType };