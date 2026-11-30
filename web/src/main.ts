import { mount } from "svelte";
import "./styles/global.css";
import App from "./App.svelte";

// Light default per design brief. Dark is a deliberate opt-in via the TopBar
// toggle, not an auto-invert — see HANDOFF.md "Theme stance".
if (!document.documentElement.dataset.theme) {
  document.documentElement.dataset.theme = "light";
}

const target = document.getElementById("app");
if (!target) throw new Error("#app not found");

const app = mount(App, { target });
export default app;
