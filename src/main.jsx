import React from "react";
import App from "./App.jsx";
import "./styles.css";

globalThis.React = React;
const { createRoot } = await import("react-dom/client");

createRoot(document.getElementById("root")).render(
  <App />,
);
