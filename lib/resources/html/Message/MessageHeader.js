import { Image } from "jsxp";
import React from "react";

// src/resources/html/Message/MessageHeader.tsx
const MessageHeader = ({ value, children }) => {
	return /* @__PURE__ */ React.createElement("section", { className: "relative select-none flex flex-row justify-between items-center w-full shadow-md" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-row gap-3 px-2 py-1" }, /* @__PURE__ */ React.createElement("div", { className: "flex items-center" }, value.Avatar ? /* @__PURE__ */ React.createElement(Image, {
		className: "w-10 h-10 rounded-full",
		src: value.Avatar,
		alt: "Avatar"
	}) : /* @__PURE__ */ React.createElement("div", { className: "w-10 h-10 rounded-full bg-white" })), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col justify-center" }, /* @__PURE__ */ React.createElement("div", { className: "font-semibold " }, value.Name), /* @__PURE__ */ React.createElement("div", { className: "text-sm text-[var(--textPreformat-background)]" }, value.Id))), /* @__PURE__ */ React.createElement("div", null, children));
};

export { MessageHeader as default };