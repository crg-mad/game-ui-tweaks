import { useValue } from "cs2/api";
import { tool } from "cs2/bindings";
import { InputActionConsumer, type InputAction } from "cs2/input";
import type { ModuleRegistry } from "cs2/modding";
import { isValidElement, type ComponentType, type ReactNode } from "react";
import { entries, Placement, useMenuEntry } from "./menu";

const toolbarPath = "game-ui/game/components/toolbar";
const navigationPath = "game-ui/common/focus/navigation-group.tsx";
const contourShortcut = "Toggle Global Contour Lines" as InputAction;
const contourIcon = "Media/Tools/Snap Options/ContourLines.svg";
type NavigationGroupProps = { children?: ReactNode; [name: string]: unknown };

export function registerContourLines(registry: ModuleRegistry) {
    const contourToggle = registry.registry.get(`${toolbarPath}/top/toggles.tsx`)?.ContourLineToggle;
    if (!contourToggle || !registry.registry.get(navigationPath)?.NavigationGroup) return;

    const dividerClasses = ["toolbar", "toolbar-legacy"].map(
        (layout) => registry.registry.get(`${toolbarPath}/${layout}.module.scss`)?.classes?.divider,
    );
    const playSound = registry.registry.get("game-ui/common/data-binding/audio-bindings.ts")?.playUISound;

    const ContourAccess = ({ move, enableShortcuts }: { move: boolean; enableShortcuts: boolean }) => {
        const showingContours = useValue(tool.contourMode$);
        const toggle = () => tool.setContourMode(!showingContours);
        useMenuEntry(entries.contourLines, move, {
            variant: "floating",
            src: contourIcon,
            selected: showingContours,
            onSelect: toggle,
        });

        if (!enableShortcuts) return null;
        return <InputActionConsumer ignoreFocusState actions={{
            [contourShortcut]: () => {
                playSound?.("select-item");
                toggle();
            },
        }} />;
    };

    registry.extend(navigationPath, "NavigationGroup", (Original) => {
        const NavigationGroup = Original as ComponentType<NavigationGroupProps>;
        const ContourNavigationGroup = ({ groupProps, children, index }: {
            groupProps: NavigationGroupProps;
            children: ReactNode[];
            index: number;
        }) => {
            const placement = useValue(entries.contourLines.placement$);
            const move = placement === Placement.MoveToUniversalMods;
            if (!move && placement !== Placement.Hide) return <NavigationGroup {...groupProps} />;

            const toggle = children[index];
            const divider = children[index + 1];
            const hasDivider = isValidElement<{ className?: string }>(divider) && divider.type === "div" &&
                !!divider.props.className && dividerClasses.includes(divider.props.className);
            const hasShortcut = isValidElement<{ enableShortcuts?: boolean }>(toggle) && !!toggle.props.enableShortcuts;

            const remaining = children.slice();
            remaining.splice(index, hasDivider ? 2 : 1);
            if (move || hasShortcut) {
                remaining.splice(index, 0, <ContourAccess key="ui-cleaner-contour" move={move} enableShortcuts={hasShortcut} />);
            }
            return <NavigationGroup {...groupProps} children={remaining} />;
        };

        return (props) => {
            const children: ReactNode = props.children;
            if (!Array.isArray(children)) return <NavigationGroup {...props} />;
            const index = children.findIndex((child) => isValidElement(child) && child.type === contourToggle);
            return index === -1
                ? <NavigationGroup {...props} />
                : <ContourNavigationGroup groupProps={props} children={children} index={index} />;
        };
    });
}
