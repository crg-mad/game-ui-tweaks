using Colossal;
using Colossal.IO.AssetDatabase;
using Colossal.Json;
using Game.Modding;
using Game.SceneFlow;
using Game.Settings;
using Game.Tools;
using System;
using System.Collections.Generic;

namespace UICleaner
{
    public enum ButtonPlacement
    {
        KeepInPlace = 0,
        MoveToUniversalMods = 1,
        Hide = 2,
    }

    [FileLocation("ModsSettings/UICleaner/UICleaner")]
    [SettingsUIGroupOrder(Layout, VanillaButtons, ModButtons, UnifiedRoadTools, SnappingDefaults)]
    [SettingsUIShowGroupName(VanillaButtons, ModButtons, UnifiedRoadTools, SnappingDefaults)]
    public sealed class Setting : ModSetting
    {
        internal const string AssetName = nameof(UICleaner);
        public const string MainTab = "Main";
        public const string Layout = "Layout";
        public const string VanillaButtons = "VanillaButtons";
        public const string ModButtons = "ModButtons";
        public const string UnifiedRoadTools = "UnifiedRoadTools";
        public const string SnappingDefaults = "SnappingDefaults";

        private HashSet<string> m_LoadedModAssemblies;

        public Setting(IMod mod) : base(mod)
        {
            SetDefaults();
        }

        [SettingsUIButton]
        [SettingsUISection(MainTab, Layout)]
        public bool ResetSettings
        {
            set
            {
                if (!value) return;

                SetDefaults();
                Apply();
                _ = AssetDatabase.global.SaveSpecificSetting(AssetName);
            }
        }

        [SettingsUISection(MainTab, VanillaButtons)]
        public ButtonPlacement ContourLines { get; set; }

        [SettingsUISection(MainTab, VanillaButtons)]
        public ButtonPlacement Encyclopedia { get; set; }

        [SettingsUISection(MainTab, VanillaButtons)]
        public ButtonPlacement FollowedCitizens { get; set; }

        [SettingsUISection(MainTab, VanillaButtons)]
        public ButtonPlacement EventJournal { get; set; }

        [SettingsUISection(MainTab, VanillaButtons)]
        public ButtonPlacement Chirper { get; set; }

        // Keep the original properties as the saved values. The dropdowns below expose the effective values.
        [SettingsUIHidden]
        public ButtonPlacement RoadBuilder { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement Platter { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement Traffic { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement FindItSearch { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement FindItPicker { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement NetworkTools { get; set; }

        [SettingsUIHidden]
        public ButtonPlacement TrafficLightsEnhancement { get; set; }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsRoadBuilderInactive))]
        public ButtonPlacement RoadBuilderPlacement
        {
            get => IsRoadBuilderInactive() ? ButtonPlacement.KeepInPlace : RoadBuilder;
            set { if (!IsRoadBuilderInactive()) RoadBuilder = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsPlatterInactive))]
        public ButtonPlacement PlatterPlacement
        {
            get => IsPlatterInactive() ? ButtonPlacement.KeepInPlace : Platter;
            set { if (!IsPlatterInactive()) Platter = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsTrafficInactive))]
        public ButtonPlacement TrafficPlacement
        {
            get => IsTrafficInactive() ? ButtonPlacement.KeepInPlace : Traffic;
            set { if (!IsTrafficInactive()) Traffic = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsFindItInactive))]
        public ButtonPlacement FindItSearchPlacement
        {
            get => IsFindItInactive() ? ButtonPlacement.KeepInPlace : FindItSearch;
            set { if (!IsFindItInactive()) FindItSearch = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsFindItInactive))]
        public ButtonPlacement FindItPickerPlacement
        {
            get => IsFindItInactive() ? ButtonPlacement.KeepInPlace : FindItPicker;
            set { if (!IsFindItInactive()) FindItPicker = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsNetworkToolsInactive))]
        public ButtonPlacement NetworkToolsPlacement
        {
            get => IsNetworkToolsInactive() ? ButtonPlacement.KeepInPlace : NetworkTools;
            set { if (!IsNetworkToolsInactive()) NetworkTools = value; }
        }

        [Exclude]
        [SettingsUISection(MainTab, ModButtons)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(IsTrafficLightsEnhancementInactive))]
        public ButtonPlacement TrafficLightsEnhancementPlacement
        {
            get => IsTrafficLightsEnhancementInactive() ? ButtonPlacement.KeepInPlace : TrafficLightsEnhancement;
            set { if (!IsTrafficLightsEnhancementInactive()) TrafficLightsEnhancement = value; }
        }

        [SettingsUISection(MainTab, UnifiedRoadTools)]
        public bool ToggleUnification { get; set; }

        [SettingsUISection(MainTab, UnifiedRoadTools)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(AreRoadOptionsDisabled))]
        public bool MoveParallelMode { get; set; }

        [SettingsUISection(MainTab, UnifiedRoadTools)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(AreRoadOptionsDisabled))]
        public bool EnableSnapAllButton { get; set; }

        [SettingsUISection(MainTab, UnifiedRoadTools)]
        [SettingsUIDisableByCondition(typeof(Setting), nameof(AreRoadOptionsDisabled))]
        public bool HidePackRow { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToExistingGeometry { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToCellLength { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToRightAngles { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToBuildingSides { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToShoreline { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToNearbyGeometry { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToGuideLines { get; set; }

        [SettingsUISection(MainTab, SnappingDefaults)]
        public bool SnapToZoneGrid { get; set; }

        public bool AreRoadOptionsDisabled() => !ToggleUnification;

        public bool IsRoadBuilderInactive() => IsModInactive("RoadBuilder");
        public bool IsPlatterInactive() => IsModInactive("Platter");
        public bool IsTrafficInactive() => IsModInactive("Traffic");
        public bool IsFindItInactive() => IsModInactive("FindIt");
        public bool IsNetworkToolsInactive() => IsModInactive("NetworkTools");
        public bool IsTrafficLightsEnhancementInactive() => IsModInactive("C2VM.TrafficLightsEnhancement");

        private bool IsModInactive(string assemblyName) => m_LoadedModAssemblies?.Contains(assemblyName) != true;

        internal bool InitializeModAvailability()
        {
            if (m_LoadedModAssemblies != null)
                return false;

            var manager = GameManager.instance?.modManager;
            if (manager?.isInitialized != true)
                return false;

            var loadedAssemblies = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            foreach (var mod in manager)
            {
                if (!mod.isLoaded)
                    continue;

                var name = mod.asset.assembly?.GetName().Name;
                if (!string.IsNullOrEmpty(name))
                    loadedAssemblies.Add(name);
            }

            m_LoadedModAssemblies = loadedAssemblies;
            return true;
        }

        internal const Snap ConfigurableRoadSnaps = Snap.ExistingGeometry | Snap.CellLength | Snap.StraightDirection
            | Snap.ObjectSide | Snap.Shoreline | Snap.NearbyGeometry | Snap.GuideLines | Snap.ZoneGrid;

        internal Snap GetRoadSnapDefaults() =>
            (SnapToExistingGeometry ? Snap.ExistingGeometry : Snap.None)
            | (SnapToCellLength ? Snap.CellLength : Snap.None)
            | (SnapToRightAngles ? Snap.StraightDirection : Snap.None)
            | (SnapToBuildingSides ? Snap.ObjectSide : Snap.None)
            | (SnapToShoreline ? Snap.Shoreline : Snap.None)
            | (SnapToNearbyGeometry ? Snap.NearbyGeometry : Snap.None)
            | (SnapToGuideLines ? Snap.GuideLines : Snap.None)
            | (SnapToZoneGrid ? Snap.ZoneGrid : Snap.None);

        public override void SetDefaults()
        {
            ContourLines = ButtonPlacement.KeepInPlace;
            Encyclopedia = ButtonPlacement.KeepInPlace;
            FollowedCitizens = ButtonPlacement.KeepInPlace;
            EventJournal = ButtonPlacement.KeepInPlace;
            Chirper = ButtonPlacement.KeepInPlace;
            RoadBuilder = ButtonPlacement.KeepInPlace;
            Platter = ButtonPlacement.KeepInPlace;
            Traffic = ButtonPlacement.KeepInPlace;
            FindItSearch = ButtonPlacement.KeepInPlace;
            FindItPicker = ButtonPlacement.KeepInPlace;
            NetworkTools = ButtonPlacement.KeepInPlace;
            TrafficLightsEnhancement = ButtonPlacement.KeepInPlace;
            ToggleUnification = false;
            MoveParallelMode = true;
            EnableSnapAllButton = false;
            HidePackRow = true;
            SnapToExistingGeometry = true;
            SnapToCellLength = true;
            SnapToRightAngles = true;
            SnapToBuildingSides = true;
            SnapToShoreline = true;
            SnapToNearbyGeometry = true;
            SnapToGuideLines = true;
            SnapToZoneGrid = true;
        }
    }

    internal sealed class LocaleEN : IDictionarySource
    {
        private readonly Setting m_Setting;

        public LocaleEN(Setting setting)
        {
            m_Setting = setting;
        }

        public IEnumerable<KeyValuePair<string, string>> ReadEntries(
            IList<IDictionaryEntryError> errors, Dictionary<string, int> indexCounts)
        {
            return new Dictionary<string, string>
            {
                { m_Setting.GetSettingsLocaleID(), "Game UI Tweaks" },
                { m_Setting.GetOptionTabLocaleID(Setting.MainTab), "General" },
                { m_Setting.GetOptionGroupLocaleID(Setting.Layout), "Layout" },
                { m_Setting.GetOptionGroupLocaleID(Setting.VanillaButtons), "Vanilla Buttons" },
                { m_Setting.GetOptionGroupLocaleID(Setting.ModButtons), "Mod Buttons" },
                { m_Setting.GetOptionGroupLocaleID(Setting.UnifiedRoadTools), "Unified Road Tools" },
                { m_Setting.GetOptionGroupLocaleID(Setting.SnappingDefaults), "Snapping Defaults" },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.ResetSettings)), "Reset Settings" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.ResetSettings)), "Return buttons to Keep in place, restore the vanilla road tool layout, and turn on all snapping defaults." },
                { m_Setting.GetEnumValueLocaleID(ButtonPlacement.KeepInPlace), "Keep in place" },
                { m_Setting.GetEnumValueLocaleID(ButtonPlacement.MoveToUniversalMods), "Move to Universal Mods" },
                { m_Setting.GetEnumValueLocaleID(ButtonPlacement.Hide), "Hide" },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.ContourLines)), "Contour Lines" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.ContourLines)), "The topography toggle on the bottom toolbar." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.Encyclopedia)), "Encyclopedia" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.Encyclopedia)), "The graduation cap next to the pause-menu gear." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.FollowedCitizens)), "Followed Citizens" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.FollowedCitizens)), "The person icon below Chirper." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.EventJournal)), "Event Journal" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.EventJournal)), "The journal icon on the right-side toolbar." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.Chirper)), "Chirper" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.Chirper)), "The Chirper button on the right-side toolbar." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.RoadBuilderPlacement)), "Road Builder" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.RoadBuilderPlacement)), "The Road Builder button on the top-left toolbar. Available when Road Builder is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.PlatterPlacement)), "Platter" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.PlatterPlacement)), "The Platter button on the top-left toolbar. Available when Platter is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.TrafficPlacement)), "Traffic" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.TrafficPlacement)), "The Traffic cone icon on the top-left toolbar. Available when Traffic is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.FindItSearchPlacement)), "Find It Search" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.FindItSearchPlacement)), "The Find It magnifying glass on the bottom toolbar. Available when Find It is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.FindItPickerPlacement)), "Find It Picker" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.FindItPickerPlacement)), "The Find It eyedropper on the bottom toolbar. Available when Find It is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.NetworkToolsPlacement)), "Network Tools" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.NetworkToolsPlacement)), "The Network Tools button on the top-left toolbar. Available when Network Tools is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.TrafficLightsEnhancementPlacement)), "Traffic Lights Enhancement" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.TrafficLightsEnhancementPlacement)), "The traffic-light button on the top-left toolbar. Available when Traffic Lights Enhancement is active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.ToggleUnification)), "Toggle Unification" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.ToggleUnification)), "Apply the road tool choices below. Turn this off to restore the vanilla layout while keeping your choices." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.MoveParallelMode)), "Move Parallel Mode" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.MoveParallelMode)), "Place Parallel Mode at the end of a combined Options row. Show its offset controls in a row below when active." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.EnableSnapAllButton)), "Enable Snap All Button" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.EnableSnapAllButton)), "Show the Snap All star in the Snapping or Options row when the game offers it." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.HidePackRow)), "Hide Pack Row" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.HidePackRow)), "Hide the Pack row while browsing Roads or placing roads, paths, and leisure piers. The empty panel also disappears before you select a road." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToExistingGeometry)), "Snap to existing geometry" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToExistingGeometry)), "Start with snapping to existing geometry enabled when available." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToCellLength)), "Snap to zoning cell length" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToCellLength)), "Start with snapping to zoning cell lengths enabled when available." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToRightAngles)), "Snap to 90 degree angles" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToRightAngles)), "Start with snapping to right angles enabled when available." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToBuildingSides)), "Snap to the sides of a building" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToBuildingSides)), "Start with snapping alongside buildings enabled when available." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToShoreline)), "Snap to shoreline" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToShoreline)), "Start with shoreline snapping enabled for assets that offer it." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToNearbyGeometry)), "Snap to nearby geometry" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToNearbyGeometry)), "Start with snapping to nearby geometry enabled for assets that offer it." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToGuideLines)), "Snap to guide lines" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToGuideLines)), "Start with snapping to guide lines enabled when available." },
                { m_Setting.GetOptionLabelLocaleID(nameof(Setting.SnapToZoneGrid)), "Snap to zone grid" },
                { m_Setting.GetOptionDescLocaleID(nameof(Setting.SnapToZoneGrid)), "Start with snapping to the zoning grid enabled when available." },
            };
        }

        public void Unload() { }
    }
}
