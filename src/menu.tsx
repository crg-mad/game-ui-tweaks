import { bindValue } from "cs2/api";
import type { ModuleRegistry } from "cs2/modding";
import { Tooltip, type Button } from "cs2/ui";
import { useLayoutEffect, useSyncExternalStore, type ComponentType } from "react";

export type ButtonProps = Parameters<typeof Button>[0];

export enum Placement {
    KeepInPlace = 0,
    MoveToUniversalMods = 1,
    Hide = 2,
}

function createEntry(setting: string, label: string) {
    let current: ButtonProps | null = null;
    const listeners = new Set<() => void>();

    function update(props: ButtonProps | null) {
        current = props;
        listeners.forEach((listener) => listener());
    }

    return {
        label,
        placement$: bindValue<Placement>("UICleaner", setting, Placement.KeepInPlace),
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
        read: () => current,
        publish(props: ButtonProps) {
            update(props);
            return () => {
                if (current === props) update(null);
            };
        },
    };
}

export const entries = {
    contourLines: createEntry("ContourLines", "Contour Lines"),
    encyclopedia: createEntry("Encyclopedia", "Encyclopedia"),
    followedCitizens: createEntry("FollowedCitizens", "Followed Citizens"),
    eventJournal: createEntry("EventJournal", "Event Journal"),
    chirper: createEntry("Chirper", "Chirper"),
    roadBuilder: createEntry("RoadBuilder", "Road Builder"),
    platter: createEntry("Platter", "Platter"),
    traffic: createEntry("Traffic", "Traffic"),
    findItSearch: createEntry("FindItSearch", "Find It Search"),
    findItPicker: createEntry("FindItPicker", "Find It Picker"),
    networkTools: createEntry("NetworkTools", "Network Tools"),
    trafficLightsEnhancement: createEntry("TrafficLightsEnhancement", "Traffic Lights Enhancement"),
};

export type MenuEntry = ReturnType<typeof createEntry>;

export function useMenuEntry(entry: MenuEntry, active: boolean, props: ButtonProps) {
    useLayoutEffect(() => {
        if (active) return entry.publish(props);
    }, [entry, active, props]);
}

export const buttonPath = "game-ui/ui/button.tsx";

export function registerMenu(registry: ModuleRegistry, GameButton: ComponentType<ButtonProps>) {
    const gameBindings = registry.registry.get("game-ui/game/data-binding/game-bindings.ts");
    const menuPanel = gameBindings?.GamePanelType?.ModsMenu;

    for (const entry of Object.values(entries)) {
        const MenuButton = () => {
            const button = useSyncExternalStore(entry.subscribe, entry.read);
            if (!button) return null;

            return <Tooltip tooltip={entry.label} direction="up">
                <GameButton {...button} aria-label={entry.label} onSelect={() => {
                    if (menuPanel) gameBindings?.closeGamePanel?.(menuPanel);
                    button.onSelect?.();
                }} />
            </Tooltip>;
        };
        registry.append("UniversalModMenu", MenuButton);
    }
}
