import { bindValue, useValue } from "cs2/api";
import { tool, toolbar } from "cs2/bindings";
import type { ModuleRegistry } from "cs2/modding";
import {
    Children, cloneElement, isValidElement, useLayoutEffect, useSyncExternalStore,
    type ComponentType, type ReactElement, type ReactNode,
} from "react";

export const sectionPath = "game-ui/game/components/tool-options/mouse-tool-options/mouse-tool-options.tsx";
const panelPath = "game-ui/game/components/tool-options/tool-options-panel.tsx";
const controlSchemePath = "game-ui/common/hooks/use-control-scheme.tsx";
const navigationScopePath = "game-ui/common/focus/auto-navigation-scope.tsx";
const localizationPath = "game-ui/common/localization/loc.generated.ts";
const snappingStar = "Media/Tools/Snap Options/All.svg";
const parallelToggle = "Media/Tools/Net Tool/Parallel.svg";
const roadsMenuIcon = /(?:^|\/)Media\/Game\/Icons\/Roads\.svg$/i;
export const activePlacementTool$ = bindValue("UICleaner", "activePlacementTool", false);
const toggleUnification$ = bindValue("UICleaner", "ToggleUnification", true);
const moveParallelMode$ = bindValue("UICleaner", "MoveParallelMode", true);
const enableSnapAllButton$ = bindValue("UICleaner", "EnableSnapAllButton", true);
const hidePackRow$ = bindValue("UICleaner", "HidePackRow", false);

export type SectionProps = { title?: ReactNode; children?: ReactNode; [name: string]: unknown };
type NavigationProps = { children?: ReactNode; initialFocused?: unknown };
type RoadSection = "pack" | "parallel" | "snapping";
type RowState = { snappingPresent: boolean; parallelNavigation: ReactElement<NavigationProps> | null };

function useRoadsMenuOpen() {
    const selectedMenu = useValue(toolbar.selectedAssetMenu$);
    const groups = useValue(toolbar.toolbarGroups$);
    return !!selectedMenu?.index && !!groups?.some((group) => group.children.some((item) =>
        item.type === toolbar.ToolbarItemType.menu && roadsMenuIcon.test(item.icon) &&
        item.entity.index === selectedMenu.index && item.entity.version === selectedMenu.version));
}

function useHidePackRow() {
    const unified = useValue(toggleUnification$);
    const hidePackRow = useValue(hidePackRow$);
    return unified && hidePackRow;
}

function isParallelToggle(element: ReactNode): element is ReactElement<{ src: string }> {
    return isValidElement<{ src?: string }>(element) && element.props.src === parallelToggle;
}

export function registerRoadOptions(registry: ModuleRegistry) {
    const title = registry.registry.get(localizationPath)?.Loc?.Toolbar;
    const navigationScope = registry.registry.get(navigationScopePath)?.AutoNavigationScope;
    if (!title?.ASSET_PACKS_PANEL_TITLE || !title.SNAPPING_TITLE || !title.PARALLEL_MODE_TITLE ||
        !navigationScope || !registry.registry.get(sectionPath)?.Section) return;

    const useOriginalVisibility = registry.registry.get(panelPath)?.useToolOptionsVisible;
    const useKeyboardAndMouseActive = registry.registry.get(controlSchemePath)?.useKeyboardAndMouseActive;
    if (typeof useOriginalVisibility === "function" && typeof useKeyboardAndMouseActive === "function") {
        registry.override(panelPath, "useToolOptionsVisible", function useToolOptionsVisible() {
            const visible = useOriginalVisibility();
            const desktop = useKeyboardAndMouseActive();
            const roadsOpen = useRoadsMenuOpen();
            const activeTool = useValue(tool.activeTool$);
            const isEditor = useValue(tool.isEditor$);
            const hidePackRow = useHidePackRow();
            const emptyRoadPanel = desktop && roadsOpen && activeTool?.id === tool.DEFAULT_TOOL && !isEditor;
            return visible && !(hidePackRow && emptyRoadPanel);
        });
    }

    const titles = new Map<unknown, RoadSection>([
        [title.ASSET_PACKS_PANEL_TITLE, "pack"],
        [title.PARALLEL_MODE_TITLE, "parallel"],
        [title.SNAPPING_TITLE, "snapping"],
    ]);

    let state: RowState = { snappingPresent: false, parallelNavigation: null };
    const listeners = new Set<() => void>();
    const read = () => state;
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    };

    function update<Key extends keyof RowState>(key: Key, value: RowState[Key]) {
        if (state[key] === value) return;
        state = { ...state, [key]: value };
        listeners.forEach((listener) => listener());
    }

    function getNavigation(children: ReactNode): ReactElement<NavigationProps> | null {
        return isValidElement<NavigationProps>(children) && children.type === navigationScope ? children : null;
    }

    registry.extend(sectionPath, "Section", (Original) => {
        const Section = Original as ComponentType<SectionProps>;

        const ParallelRow = (props: SectionProps) => {
            const { snappingPresent } = useSyncExternalStore(subscribe, read);
            const navigation = getNavigation(props.children);
            const hasParallelToggle = Children.toArray(navigation?.props.children).some(isParallelToggle);
            const move = snappingPresent && hasParallelToggle;

            useLayoutEffect(() => {
                if (!move) return;
                update("parallelNavigation", navigation);
                return () => { update("parallelNavigation", null); };
            }, [move, navigation]);

            return move ? null : <Section {...props} />;
        };

        const SnappingRow = ({ section, moveParallelMode }: { section: SectionProps; moveParallelMode: boolean }) => {
            const { parallelNavigation } = useSyncExternalStore(subscribe, read);
            const enableSnapAllButton = useValue(enableSnapAllButton$);
            const navigation = getNavigation(section.children);
            const canMerge = moveParallelMode && navigation !== null;

            useLayoutEffect(() => {
                if (!canMerge) return;
                update("snappingPresent", true);
                return () => { update("snappingPresent", false); };
            }, [canMerge]);

            if (!navigation || (!moveParallelMode && enableSnapAllButton)) return <Section {...section} />;
            const snappingControls = Children.toArray(navigation.props.children).filter((child) =>
                enableSnapAllButton || !isValidElement<{ src?: string }>(child) || child.props.src !== snappingStar);
            if (!moveParallelMode) {
                return <Section {...section} children={cloneElement(navigation, undefined, ...snappingControls)} />;
            }

            const parallelControls = Children.toArray(parallelNavigation?.props.children);
            const toggle = parallelControls.find(isParallelToggle);
            const offsetControls = parallelControls.filter((child) => child !== toggle);

            const controls = cloneElement(navigation, undefined, ...snappingControls,
                toggle ? cloneElement(toggle, { key: "road-options-parallel" }) : null);
            return <>
                <Section {...section} title="Options" children={controls} />
                {parallelNavigation && offsetControls.length > 0 && <Section title="Parallel Options"
                    children={cloneElement(parallelNavigation, { initialFocused: undefined }, ...offsetControls)} />}
            </>;
        };

        const PackRow = (props: SectionProps) => {
            const activePlacementTool = useValue(activePlacementTool$);
            const hidePackRow = useHidePackRow();
            const roadsOpen = useRoadsMenuOpen();
            return hidePackRow && (activePlacementTool || roadsOpen) ? null : <Section {...props} />;
        };

        const RoadOptionsSection = ({ kind, section }: { kind: Exclude<RoadSection, "pack">; section: SectionProps }) => {
            const activePlacementTool = useValue(activePlacementTool$);
            const unified = useValue(toggleUnification$);
            const moveParallelMode = useValue(moveParallelMode$);
            if (!unified || !activePlacementTool) return <Section {...section} />;
            if (kind === "snapping") return <SnappingRow section={section} moveParallelMode={moveParallelMode} />;
            return moveParallelMode ? <ParallelRow {...section} /> : <Section {...section} />;
        };

        return (props: SectionProps) => {
            const kind = isValidElement(props.title) ? titles.get(props.title.type) : undefined;
            if (kind === "pack") return <PackRow {...props} />;
            return kind ? <RoadOptionsSection kind={kind} section={props} /> : <Section {...props} />;
        };
    });
}
