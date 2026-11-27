using System;
using System.Collections.Generic;
using Colossal.Serialization.Entities;
using Colossal.UI.Binding;
using Game;
using Game.Prefabs;
using Game.SceneFlow;
using Game.Tools;
using Game.UI;
using Unity.Entities;

namespace UICleaner
{
    public sealed partial class RoadScopeBindings : UISystemBase
    {
        private ValueBinding<bool> m_ActivePlacementTool;
        private ToolSystem m_ToolSystem;
        private PrefabSystem m_PrefabSystem;
        private Setting m_Setting;
        private Snap m_RoadSnapDefaults;
        private readonly Dictionary<Entity, Snap> m_AppliedSnapOptions = new Dictionary<Entity, Snap>();

        protected override void OnCreate()
        {
            base.OnCreate();
            m_ToolSystem = World.GetExistingSystemManaged<ToolSystem>();
            m_PrefabSystem = World.GetExistingSystemManaged<PrefabSystem>();
            m_ActivePlacementTool = new ValueBinding<bool>(nameof(UICleaner), "activePlacementTool", false);
            AddBinding(m_ActivePlacementTool);
            m_Setting = Mod.Settings;
            m_RoadSnapDefaults = m_Setting.GetRoadSnapDefaults();
            m_Setting.onSettingsApplied += OnSettingsApplied;
        }

        protected override void OnDestroy()
        {
            m_Setting.onSettingsApplied -= OnSettingsApplied;
            base.OnDestroy();
        }

        protected override void OnGamePreload(Purpose purpose, GameMode mode)
        {
            base.OnGamePreload(purpose, mode);
            m_AppliedSnapOptions.Clear();
        }

        protected override void OnUpdate()
        {
            base.OnUpdate();
            m_ToolSystem ??= World.GetExistingSystemManaged<ToolSystem>();

            var netTool = m_ToolSystem?.activeTool as NetToolSystem;
            var prefab = netTool != null ? m_ToolSystem.activePrefab : null;
            bool supportedPlacement = GameManager.instance.gameMode == GameMode.Game
                && netTool != null
                && IsSupportedNetwork(prefab);
            m_ActivePlacementTool.Update(supportedPlacement);
            if (supportedPlacement)
                ApplySnapDefaults(netTool, prefab);
        }

        private void ApplySnapDefaults(NetToolSystem netTool, PrefabBase prefab)
        {
            m_PrefabSystem ??= World.GetExistingSystemManaged<PrefabSystem>();
            if (m_PrefabSystem == null)
                return;

            // NetToolSystem loads and stores the selected snap mask by this same toolbar category.
            m_PrefabSystem.TryGetComponentData(prefab, out UIObjectData uiObject);
            m_AppliedSnapOptions.TryGetValue(uiObject.m_Group, out Snap applied);
            if (applied == Setting.ConfigurableRoadSnaps)
                return;

            netTool.GetAvailableSnapMask(out Snap onMask, out Snap offMask);
            Snap pending = onMask & offMask & Setting.ConfigurableRoadSnaps & ~applied;
            if (pending == Snap.None)
                return;

            netTool.selectedSnap = (netTool.selectedSnap & ~pending) | (m_RoadSnapDefaults & pending);
            m_AppliedSnapOptions[uiObject.m_Group] = applied | pending;
        }

        private void OnSettingsApplied(Game.Settings.Setting setting)
        {
            Snap defaults = m_Setting.GetRoadSnapDefaults();
            Snap changed = m_RoadSnapDefaults ^ defaults;
            if (changed == Snap.None)
                return;

            m_RoadSnapDefaults = defaults;
            foreach (Entity group in new List<Entity>(m_AppliedSnapOptions.Keys))
                m_AppliedSnapOptions[group] &= ~changed;
        }

        private static bool IsSupportedNetwork(PrefabBase prefab)
        {
            if (prefab == null)
                return false;

            if (prefab is RoadPrefab or PathwayPrefab)
                return true;

            return prefab is NetGeometryPrefab
                && (prefab.name.StartsWith("LeisurePier", StringComparison.Ordinal)
                    || prefab.name is "OneWayBikePath" or "TwoWayBikePath");
        }
    }
}
