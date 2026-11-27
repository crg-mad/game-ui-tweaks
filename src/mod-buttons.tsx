import { useValue } from "cs2/api";
import type { ModuleRegistry } from "cs2/modding";
import { isValidElement, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { buttonPath, entries, Placement, useMenuEntry, type ButtonProps, type MenuEntry } from "./menu";
import styles from "./launchers.module.scss";

const gameScreenStylesPath = "game-ui/game/components/game-main-screen.module.scss";
const toolbarPath = "game-ui/game/components/toolbar";
type LauncherSource = "top-left" | "traffic-anchor" | "find-it";

type Launcher = {
    entry: MenuEntry;
    source: LauncherSource;
    matches: (props: ButtonProps) => boolean;
};

function hasFindItIcon(props: ButtonProps, file: string): boolean {
    return props.src === `coui://ui-mods/images/${file}` &&
        !!props.className?.split(/\s+/).includes("ToolbarIcon_qCS");
}

const launchers: Launcher[] = [
    {
        entry: entries.roadBuilder,
        source: "top-left",
        matches: (props) => {
            const icon = props.children;
            if (!isValidElement<{ style?: { maskImage?: string } }>(icon) || icon.type !== "img") return false;
            const mask = icon.props.style?.maskImage;
            return mask === "url(coui://ui-mods/images/RB_ModIcon.svg)" ||
                mask === "url(coui://ui-mods/images/RB_ModIconActive.svg)";
        },
    },
    { entry: entries.platter, source: "top-left", matches: (props) => props.src === "coui://platter/logo.svg" },
    { entry: entries.traffic, source: "traffic-anchor", matches: (props) => props.src === "coui://ui-mods/traffic-images/traffic_icon.svg" },
    { entry: entries.findItSearch, source: "find-it", matches: (props) => hasFindItIcon(props, "Magnifier.svg") },
    { entry: entries.findItPicker, source: "find-it", matches: (props) => hasFindItIcon(props, "PickerPicker.svg") },
    { entry: entries.networkTools, source: "top-left", matches: (props) => props.src === "coui://nt/Logo.svg" },
    {
        entry: entries.trafficLightsEnhancement,
        source: "top-left",
        matches: (props) => props.src === "Media/Game/Icons/TrafficLights.svg" && props.tooltipLabel === true,
    },
];

function findToolbarItem(marker: HTMLElement | null, toolbarClass?: string): HTMLElement | null {
    if (!toolbarClass) return null;

    for (let item = marker; item?.parentElement; item = item.parentElement) {
        if (item.parentElement.classList.contains(toolbarClass)) return item;
    }
    return null;
}

export function registerModButtons(registry: ModuleRegistry, GameButton: ComponentType<ButtonProps>) {
    const topLeftClass = registry.registry.get(gameScreenStylesPath)?.classes?.infoMenuLayout;
    const mainToolbar = registry.registry.get(`${toolbarPath}/toolbar.module.scss`)?.classes;
    const legacyToolbar = registry.registry.get(`${toolbarPath}/toolbar-legacy.module.scss`)?.classes;

    function findSourceItem(marker: HTMLSpanElement | null, source: LauncherSource): Element | null {
        if (source !== "find-it") return findToolbarItem(marker, topLeftClass);

        const inDesktopToolbar = findToolbarItem(marker, mainToolbar?.toolbar) || findToolbarItem(marker, legacyToolbar?.toolbar);
        let sibling = marker?.nextSibling;
        while (sibling && sibling.nodeType !== 1) sibling = sibling.nextSibling;
        const divider = sibling as Element | null | undefined;
        // Find It inserts the same divider after each button in both desktop layouts.
        return inDesktopToolbar && mainToolbar?.divider && divider?.tagName.toLowerCase() === "div" &&
            divider.classList.contains(mainToolbar.divider) ? divider : null;
    }

    const ToolbarLauncher = ({ launcher, button }: { launcher: Launcher; button: ButtonProps }) => {
        const placement = useValue(launcher.entry.placement$);
        const marker = useRef<HTMLSpanElement>(null);
        const [sourceItem, setSourceItem] = useState<Element | null>(null);
        const move = sourceItem !== null && placement === Placement.MoveToUniversalMods;
        const hidden = move || (sourceItem !== null && placement === Placement.Hide);

        useLayoutEffect(() => {
            setSourceItem(findSourceItem(marker.current, launcher.source));
        }, [launcher]);

        useLayoutEffect(() => {
            if (!hidden || !sourceItem || sourceItem === marker.current) return;
            const className = launcher.source === "traffic-anchor" ? styles.trafficAnchor : styles.removedItem;
            sourceItem.classList.add(className);
            return () => { sourceItem.classList.remove(className); };
        }, [hidden, sourceItem, launcher]);

        const menuProps: ButtonProps = launcher.source === "find-it"
            ? { ...button, variant: "floating", className: undefined }
            : button;
        useMenuEntry(launcher.entry, move, menuProps);

        return <>
            {!hidden && <GameButton {...button} />}
            <span ref={marker} style={{ display: "none" }} />
        </>;
    };

    registry.override(buttonPath, "Button", (props: ButtonProps) => {
        const launcher = typeof props.onSelect === "function"
            ? launchers.find((target) => props.variant === (target.source === "find-it" ? "icon" : "floating") && target.matches(props))
            : undefined;
        return launcher ? <ToolbarLauncher launcher={launcher} button={props} /> : <GameButton {...props} />;
    });
}
