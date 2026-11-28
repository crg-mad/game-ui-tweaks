using Colossal.UI.Binding;
using Game.UI;
using System;
using System.Collections.Generic;

namespace UICleaner
{
    public sealed partial class SettingsBindings : UISystemBase
    {
        private readonly List<Action> m_UpdateBindings = new List<Action>();
        private Setting m_Setting;

        protected override void OnCreate()
        {
            base.OnCreate();
            m_Setting = Mod.Settings;
            m_Setting.InitializeModAvailability();

            BindValue(nameof(Setting.HideVegetationSlopeControls),
                settings => settings.HideVegetationSlopeControls && !settings.IsTreeControllerInactive());
            Bind(nameof(Setting.ContourLines), settings => settings.ContourLines);
            Bind(nameof(Setting.Encyclopedia), settings => settings.Encyclopedia);
            Bind(nameof(Setting.FollowedCitizens), settings => settings.FollowedCitizens);
            Bind(nameof(Setting.EventJournal), settings => settings.EventJournal);
            Bind(nameof(Setting.Chirper), settings => settings.Chirper);
            Bind(nameof(Setting.RoadBuilder), settings => settings.RoadBuilderPlacement);
            Bind(nameof(Setting.Platter), settings => settings.PlatterPlacement);
            Bind(nameof(Setting.Traffic), settings => settings.TrafficPlacement);
            Bind(nameof(Setting.FindItSearch), settings => settings.FindItSearchPlacement);
            Bind(nameof(Setting.FindItPicker), settings => settings.FindItPickerPlacement);
            Bind(nameof(Setting.NetworkTools), settings => settings.NetworkToolsPlacement);
            Bind(nameof(Setting.TrafficLightsEnhancement), settings => settings.TrafficLightsEnhancementPlacement);
            BindValue(nameof(Setting.ToggleUnification), settings => settings.ToggleUnification);
            BindValue(nameof(Setting.MoveParallelMode), settings => settings.MoveParallelMode);
            BindValue(nameof(Setting.EnableSnapAllButton), settings => settings.EnableSnapAllButton);
            BindValue(nameof(Setting.HidePackRow), settings => settings.HidePackRow);
            BindValue(nameof(Setting.CollapseAnarchyOptions),
                settings => settings.CollapseAnarchyOptions && !settings.AreAnarchyOptionsDisabled());
            m_Setting.onSettingsApplied += OnSettingsApplied;
        }

        protected override void OnUpdate()
        {
            base.OnUpdate();
            if (m_Setting.InitializeModAvailability())
                OnSettingsApplied(m_Setting);
        }

        protected override void OnDestroy()
        {
            m_Setting.onSettingsApplied -= OnSettingsApplied;
            base.OnDestroy();
        }

        private void Bind(string name, Func<Setting, ButtonPlacement> read)
        {
            BindValue(name, settings => (int)read(settings));
        }

        private void BindValue<T>(string name, Func<Setting, T> read)
        {
            var binding = new ValueBinding<T>(nameof(UICleaner), name, read(m_Setting));
            AddBinding(binding);
            m_UpdateBindings.Add(() => binding.Update(read(m_Setting)));
        }

        private void OnSettingsApplied(Game.Settings.Setting setting)
        {
            foreach (var updateBinding in m_UpdateBindings)
            {
                updateBinding();
            }
        }
    }
}
