import { bindValue, useValue } from "cs2/api";
import { AutoNavigationScope, NavigationDirection } from "cs2/input";
import { useLocalization } from "cs2/l10n";
import type { ModuleRegistry } from "cs2/modding";
import { Children, Fragment, isValidElement, useLayoutEffect, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import styles from "./anarchy-options.module.scss";
import { activePlacementTool$, sectionPath, type SectionProps } from "./road-options";

const collapseAnarchyOptions$ = bindValue("UICleaner", "CollapseAnarchyOptions", false);
const toolButtonPath = "game-ui/game/components/tool-options/tool-button/tool-button.tsx";

type ToolButtonProps = {
    children: ReactNode;
    className: string;
    disabled: boolean;
    onSelect: () => void;
    selected: boolean;
    tooltip: string;
};

const sections = [
    { name: "Left", flag: 1, icon: "RoadUpgradeQuay.svg" },
    { name: "Right", flag: 2, icon: "RoadUpgradeQuay.svg" },
    { name: "General", flag: 4, icon: "NetworkGround.svg" },
];

function hasUpgrade(children: ReactNode, icon: string) {
    return Children.toArray(children).some((child) =>
        isValidElement<{ src?: string; upgrade?: number }>(child) &&
        child.props.src === `coui://uil/Standard/${icon}` &&
        typeof child.props.upgrade === "number");
}

export function registerAnarchyOptions(registry: ModuleRegistry) {
    const ToolButton = registry.registry.get(toolButtonPath)?.ToolButton as ComponentType<ToolButtonProps> | undefined;
    if (!ToolButton || !registry.registry.get(sectionPath)?.Section) return;

    let state = { present: 0, expanded: 0 };
    const listeners = new Set<() => void>();
    const read = () => state;
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => { listeners.delete(listener); };
    };

    function update(present: number, expanded: number) {
        if (present === state.present && expanded === state.expanded) return;
        state = { present, expanded };
        listeners.forEach((listener) => listener());
    }

    registry.extend(sectionPath, "Section", (Original) => {
        const Section = Original as ComponentType<SectionProps>;

        const CollapsibleRow = ({ section, flag, labels }: { section: SectionProps; flag: number; labels: string[] }) => {
            const { present, expanded } = useSyncExternalStore(subscribe, read);

            useLayoutEffect(() => {
                update(state.present | flag, state.expanded);
                return () => {
                    const remaining = state.present & ~flag;
                    update(remaining, remaining ? state.expanded : 0);
                };
            }, [flag]);

            const first = sections.find((row) => present & row.flag);
            return <>
                {first?.flag === flag && <Section title="Anarchy Options">
                    <AutoNavigationScope direction={NavigationDirection.Horizontal}>
                        {sections.map((row, index) => {
                            const open = !!(expanded & row.flag);
                            return <ToolButton key={row.name} selected={open} tooltip={labels[index]}
                                className={styles.letterButton}
                                disabled={!(present & row.flag)}
                                onSelect={() => {
                                    if (state.present & row.flag) update(state.present, state.expanded ^ row.flag);
                                }}>
                                <span className={styles.letter} aria-label={labels[index]}>{row.name[0]}</span>
                            </ToolButton>;
                        })}
                    </AutoNavigationScope>
                </Section>}
                {!!(expanded & flag) && <Section {...section} />}
            </>;
        };

        const AnarchyCandidate = (section: SectionProps) => {
            const enabled = useValue(collapseAnarchyOptions$);
            const activePlacement = useValue(activePlacementTool$);
            const { translate } = useLocalization();
            const content = section.children;
            if (!enabled || !activePlacement || !isValidElement<{ children?: ReactNode }>(content)) {
                return <Section {...section} />;
            }

            const labels = sections.map(({ name }) => translate(`Anarchy.SECTION_TITLE[${name}]`, name) ?? name);
            const row = sections.find(({ icon }, index) =>
                section.title === labels[index] && hasUpgrade(content.props.children, icon));
            return row ? <CollapsibleRow section={section} flag={row.flag} labels={labels} /> : <Section {...section} />;
        };

        return (props: SectionProps) => {
            if (typeof props.title !== "string" || !isValidElement(props.children) || props.children.type !== Fragment) {
                return <Section {...props} />;
            }
            return <AnarchyCandidate {...props} />;
        };
    });
}
