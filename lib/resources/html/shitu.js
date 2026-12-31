import _lvy_asset_5_default from "../../_virtual/_lvy-asset_5.js";
import HTML from "./HTML.js";
import { Avatar } from "./Avatar.js";
import { getAvatar } from "../../model/utils/utilsx.js";
import { BackgroundImage } from "jsxp";
import React from "react";

// src/resources/html/shitu.tsx
const Shitu = ({ user_id, minghao, renwu, tudinum, newchengyuan, shimen, rw1, wancheng1, rw2, wancheng2, rw3, wancheng3, chengyuan }) => {
	return /* @__PURE__ */ React.createElement(HTML, null, /* @__PURE__ */ React.createElement(BackgroundImage, {
		src: _lvy_asset_5_default,
		className: " bg-cover bg-gradient-to-b from-blue-100 to-blue-300 flex flex-col items-center py-8"
	}, /* @__PURE__ */ React.createElement("div", { className: "w-full max-w-2xl mx-auto" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-row items-center gap-6 mb-6" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-center" }, /* @__PURE__ */ React.createElement(Avatar, {
		src: getAvatar(user_id),
		rootClassName: "w-60 h-60",
		className: "w-40 h-40"
	}), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-gray-700" }, "账号：", user_id)), /* @__PURE__ */ React.createElement("div", { className: "flex-1 flex flex-col gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "text-base text-blue-800 font-bold" }, "名号: ", minghao), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "任务阶段: ", renwu), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "师门人数: ", tudinum), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "未出师徒弟: ", newchengyuan), /* @__PURE__ */ React.createElement("div", { className: "text-base text-green-700" }, "师徒积分：", shimen))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white/80 p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-xl font-bold text-blue-700 mb-2" }, "[师徒任务]"), /* @__PURE__ */ React.createElement("div", { className: "w-full flex flex-col gap-2" }, /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "任务1："), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-800" }, rw1, " ", wancheng1), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "任务2："), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-800" }, rw2, " ", wancheng2), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-700" }, "任务3："), /* @__PURE__ */ React.createElement("div", { className: "text-base text-gray-800" }, rw3, " ", wancheng3))), /* @__PURE__ */ React.createElement("div", { className: "rounded-xl shadow-lg bg-white/80 p-6 mb-6 flex flex-col items-center" }, /* @__PURE__ */ React.createElement("div", { className: "text-xl font-bold text-blue-700 mb-2" }, "[座下门徒]"), /* @__PURE__ */ React.createElement("div", { className: "w-full flex flex-wrap gap-2" }, chengyuan?.map((item, index) => /* @__PURE__ */ React.createElement("span", {
		key: index,
		className: "inline-block bg-blue-100 text-blue-900 rounded px-3 py-1 text-sm font-semibold"
	}, item)))))));
};

export { Shitu as default };