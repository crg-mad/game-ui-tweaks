using Colossal.IO.AssetDatabase;
using Colossal.Logging;
using Game;
using Game.Modding;
using Game.SceneFlow;
using Game.UI.InGame;

namespace UICleaner
{
    public sealed class Mod : IMod
    {
        private static readonly ILog Log = LogManager.GetLogger(nameof(UICleaner)).SetShowsErrorsInUI(false);
        private LocaleEN m_Locale;

        internal static Setting Settings { get; private set; }

        public void OnLoad(UpdateSystem updateSystem)
        {
            Settings = new Setting(this);
            AssetDatabase.global.LoadSettings(Setting.AssetName, Settings, new Setting(this));

            m_Locale = new LocaleEN(Settings);
            GameManager.instance.localizationManager.AddSource("en-US", m_Locale);
            Settings.RegisterInOptionsUI();
            updateSystem.UpdateAt<SettingsBindings>(SystemUpdatePhase.UIUpdate);
            updateSystem.UpdateBefore<RoadScopeBindings, ToolUISystem>(SystemUpdatePhase.UIUpdate);

            Log.Info("Game UI Tweaks registered its settings.");
        }

        public void OnDispose()
        {
            Settings?.UnregisterInOptionsUI();
            if (m_Locale != null)
            {
                GameManager.instance.localizationManager.RemoveSource("en-US", m_Locale);
                m_Locale = null;
            }

            Settings = null;
        }
    }
}
