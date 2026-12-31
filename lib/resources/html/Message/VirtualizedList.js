import React from "react";

// src/resources/html/Message/VirtualizedList.tsx
function VirtualizedList({ items, render, itemKey, className }) {
	return /* @__PURE__ */ React.createElement("section", { className: className ?? "overflow-auto relative" }, /* @__PURE__ */ React.createElement("div", null, items.map((item, index) => /* @__PURE__ */ React.createElement("div", { key: itemKey(item, index) }, render(item, index)))));
}

export { VirtualizedList, VirtualizedList as default };