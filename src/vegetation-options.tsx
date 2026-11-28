import { bindValue, useValue } from "cs2/api";
import { useLocalization } from "cs2/l10n";
import type { ModuleRegistry } from "cs2/modding";
import { isValidElement, type ComponentType } from "react";
import { sectionPath, type SectionProps } from "./road-options";

const hideSlopeControls$ = bindValue("UICleaner", "HideVegetationSlopeControls", false);

type SlopeControlProps = {
    value?: number;
    onChange?: (value: number) => void;
    downTooltip?: string;
    upTooltip?: string;
};

export function registerVegetationOptions(registry: ModuleRegistry) {
    if (!registry.registry.get(sectionPath)?.Section) return;

    registry.extend(sectionPath, "Section", (Original) => {
        const Section = Original as ComponentType<SectionProps>;

        const SlopeCandidate = (props: SectionProps) => {
            const hideSlopeControls = useValue(hideSlopeControls$);
            const { translate } = useLocalization();
            const min = translate("YY_TREE_CONTROLLER[min-slope]", "Min Slope") ?? "Min Slope";
            const max = translate("YY_TREE_CONTROLLER[max-slope]", "Max Slope") ?? "Max Slope";
            return hideSlopeControls && (props.title === min || props.title === max)
                ? null
                : <Section {...props} />;
        };

        return (props: SectionProps) => {
            const controls = props.children;
            if (typeof props.title === "string" && isValidElement<SlopeControlProps>(controls) &&
                typeof controls.props.value === "number" && typeof controls.props.onChange === "function" &&
                typeof controls.props.downTooltip === "string" && typeof controls.props.upTooltip === "string") {
                return <SlopeCandidate {...props} />;
            }
            return <Section {...props} />;
        };
    });
}
