import type { Theme } from "../pages/Home";

export function ToTheme(string: string): Theme {
    const theme = string.toLowerCase();
    if (theme === "light") return "Light";
    if (theme === "dark") return "Dark";
    return "System";
}