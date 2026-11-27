import { useValue } from "cs2/api";
import { InputActionConsumer, type InputAction } from "cs2/input";
import type { ModuleRegistry } from "cs2/modding";
import { forwardRef, isValidElement, useLayoutEffect, useMemo, useRef, type ComponentType, type ReactNode, type Ref } from "react";
import { entries, Placement, useMenuEntry, type ButtonProps, type MenuEntry } from "./menu";
import styles from "./launchers.module.scss";

const rightMenuPath = "game-ui/game/components/right-menu/right-menu";
const tutorialTargetPath = "game-ui/game/components/tutorials/tutorial-target/tutorial-target.tsx";
const audioPath = "game-ui/common/data-binding/audio-bindings.ts";

type TutorialTargetProps = { children?: ReactNode; [name: string]: unknown };
type RightMenuButtonProps = Pick<ButtonProps, "src" | "selected" | "selectSound" | "onSelect"> & {
    shortcut?: string;
    locked?: boolean;
};
type RightMenuEntry = { icon?: string; shortcut: string; entry: MenuEntry; popupAnchor?: string };

export function registerRightMenu(registry: ModuleRegistry) {
    const images = registry.registry.get(`${rightMenuPath}.tsx`)?.images;
    const chirperPopupAnchor = registry.registry.get(`${rightMenuPath}.module.scss`)?.classes?.chirperPopupAnchor;
    const TutorialTarget = registry.registry.get(tutorialTargetPath)?.TutorialTarget as
        ComponentType<TutorialTargetProps & { ref?: Ref<HTMLElement> }> | undefined;
    if (!TutorialTarget || !images) return;

    const playSound = registry.registry.get(audioPath)?.playUISound;
    const buttons: RightMenuEntry[] = [
        { icon: images.lifepath, shortcut: "Lifepath Panel", entry: entries.followedCitizens },
        { icon: images.journal, shortcut: "Event Journal Panel", entry: entries.eventJournal },
    ];
    if (chirperPopupAnchor) {
        buttons.push({ icon: images.chirper, shortcut: "Chirper Panel", entry: entries.chirper, popupAnchor: chirperPopupAnchor });
    }

    const RightMenuTarget = ({ target, targetProps, targetRef, button }: {
        target: RightMenuEntry;
        targetProps: TutorialTargetProps;
        targetRef: Ref<HTMLElement>;
        button: RightMenuButtonProps;
    }) => {
        const placement = useValue(target.entry.placement$);
        const { onSelect, locked, selected, selectSound } = button;
        const move = placement === Placement.MoveToUniversalMods && typeof onSelect === "function";
        const hidden = move || placement === Placement.Hide;
        useMenuEntry(target.entry, move, { variant: "floating", src: target.icon, selected, disabled: locked, selectSound, onSelect });

        const marker = useRef<HTMLSpanElement>(null);
        useLayoutEffect(() => {
            const anchor = marker.current?.parentElement;
            if (!hidden || !target.popupAnchor || !anchor?.classList.contains(target.popupAnchor)) return;

            anchor.classList.add(styles.chirperPopupAnchor);
            return () => { anchor.classList.remove(styles.chirperPopupAnchor); };
        }, [hidden, target.popupAnchor]);

        const actions = useMemo(() => onSelect ? {
            [target.shortcut as InputAction]: () => {
                if (selectSound !== null) playSound?.(selectSound ?? "select-item");
                onSelect();
            },
        } : null, [target.shortcut, onSelect, selectSound]);

        if (!hidden) return <TutorialTarget {...targetProps} ref={targetRef} />;
        const shortcut = <InputActionConsumer actions={actions} disabled={locked} ignoreFocusState />;
        return target.popupAnchor ? <><span ref={marker} style={{ display: "none" }} />{shortcut}</> : shortcut;
    };

    registry.override(tutorialTargetPath, "TutorialTarget", forwardRef<HTMLElement, TutorialTargetProps>(
        (props, ref) => {
            const button = props.children;
            if (isValidElement<RightMenuButtonProps>(button)) {
                const { src, shortcut } = button.props;
                const target = buttons.find((item) => item.icon && item.icon === src && item.shortcut === shortcut);
                if (target) return <RightMenuTarget target={target} targetProps={props} targetRef={ref} button={button.props} />;
            }
            return <TutorialTarget {...props} ref={ref} />;
        },
    ));
}
