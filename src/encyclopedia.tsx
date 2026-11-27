import { useValue } from "cs2/api";
import type { ModuleRegistry } from "cs2/modding";
import { isValidElement, useLayoutEffect, useRef, type ComponentType, type ReactNode } from "react";
import { entries, Placement, useMenuEntry } from "./menu";

const screenStylesPath = "game-ui/game/components/game-main-screen.module.scss";
const tooltipPath = "game-ui/common/tooltip/description-tooltip/description-tooltip.tsx";
const advisorIcon = "Media/Glyphs/Advisor.svg";

type TooltipProps = { children?: ReactNode; [name: string]: unknown };
type AdvisorButton = { src?: string; className?: string; selected?: boolean; onSelect?: () => void };

function RemovedButtonGroup({ groupClass }: { groupClass: string }) {
    const marker = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        const group = marker.current?.parentElement;
        if (!group?.classList.contains(groupClass)) return;

        const originalDisplay = group.style.display;
        group.style.display = "none";
        return () => { group.style.display = originalDisplay; };
    }, [groupClass]);

    return <span ref={marker} style={{ display: "none" }} />;
}

export function registerEncyclopedia(registry: ModuleRegistry) {
    const groupClass = registry.registry.get(screenStylesPath)?.classes?.pauseMenuToggle;
    if (!groupClass || !registry.registry.get(tooltipPath)?.DescriptionTooltip) return;

    registry.extend(tooltipPath, "DescriptionTooltip", (Original) => {
        const DescriptionTooltip = Original as ComponentType<TooltipProps>;
        const EncyclopediaTooltip = ({ tooltip, button }: { tooltip: TooltipProps; button: AdvisorButton }) => {
            const placement = useValue(entries.encyclopedia.placement$);
            const move = placement === Placement.MoveToUniversalMods && typeof button.onSelect === "function";
            useMenuEntry(entries.encyclopedia, move, {
                variant: "floating",
                src: advisorIcon,
                tinted: true,
                selected: button.selected,
                onSelect: button.onSelect,
            });

            return move || placement === Placement.Hide
                ? <RemovedButtonGroup groupClass={groupClass} />
                : <DescriptionTooltip {...tooltip} />;
        };

        return (props) => {
            const button = props.children;
            return isValidElement<AdvisorButton>(button) && button.props.src === advisorIcon && button.props.className === groupClass
                ? <EncyclopediaTooltip tooltip={props} button={button.props} />
                : <DescriptionTooltip {...props} />;
        };
    });
}
