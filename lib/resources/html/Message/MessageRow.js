import MessageBubble from "./MessageBubble.js";
import { Image } from "jsxp";
import React from "react";
import classNames from "classnames";

// src/resources/html/Message/MessageRow.tsx
const MessageRow = ({ item, isOwnMessage }) => {
	return /* @__PURE__ */ React.createElement("div", { className: classNames("flex gap-3 mb-4 px-4", {
		"flex-row-reverse": isOwnMessage,
		"flex-row": !isOwnMessage
	}) }, /* @__PURE__ */ React.createElement("div", { className: classNames("flex-shrink-0", {
		"order-2": isOwnMessage,
		"order-1": !isOwnMessage
	}) }, item.UserAvatar ? /* @__PURE__ */ React.createElement(Image, {
		className: "user-avatar w-10 h-10 rounded-full border-2 border-slate-600/50 shadow-md",
		src: item.UserAvatar,
		alt: "用户头像"
	}) : /* @__PURE__ */ React.createElement("div", { className: "user-avatar w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center border-2 border-slate-600/50 shadow-md" }, /* @__PURE__ */ React.createElement("span", { className: "text-slate-300 text-xs font-medium" }, "用户"))), /* @__PURE__ */ React.createElement("div", { className: classNames("flex-1", {
		"order-1": isOwnMessage,
		"order-2": !isOwnMessage
	}) }, /* @__PURE__ */ React.createElement(MessageBubble, {
		data: item.data,
		createAt: item.CreateAt,
		isOwnMessage
	})));
};

export { MessageRow as default };