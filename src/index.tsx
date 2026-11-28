import type { ModRegistrar } from "cs2/modding";
import type { ComponentType } from "react";
import { registerContourLines } from "./contour-lines";
import { registerEncyclopedia } from "./encyclopedia";
import { buttonPath, registerMenu, type ButtonProps } from "./menu";
import { registerModButtons } from "./mod-buttons";
import { registerRightMenu } from "./right-menu";
import { registerRoadOptions } from "./road-options";
import { registerAnarchyOptions } from "./anarchy-options";
import { registerVegetationOptions } from "./vegetation-options";

const register: ModRegistrar = (registry) => {
    registerRoadOptions(registry);
    registerAnarchyOptions(registry);
    registerVegetationOptions(registry);
    const GameButton = registry.registry.get(buttonPath)?.Button as ComponentType<ButtonProps> | undefined;
    if (!GameButton || !registry.registry.get("game-ui/modding/modding-hook.tsx")?.ModdingHook) return;

    registerMenu(registry, GameButton);
    registerContourLines(registry);
    registerEncyclopedia(registry);
    registerRightMenu(registry);
    registerModButtons(registry, GameButton);
};

export default register;
