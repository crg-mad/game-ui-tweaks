# Game UI Tweaks

Open **Options → Game UI Tweaks** and choose **Buttons**, **Unified Road Tools**, **Snapping Defaults**, or **Vegetation Tools** from the tabs at the top. The **Buttons** tab contains both **Vanilla Buttons** and **Mod Buttons**. Each supported button has three choices that take effect in the current city.

- **Keep in place** shows the button in its original toolbar.
- **Move to Universal Mods** places the button in the built-in menu on the right and closes the gap it leaves.
- **Hide** removes the button from both places. Existing keyboard shortcuts continue to work when the original action is available.

| Section | Buttons | Initial placement |
| --- | --- | --- |
| Vanilla Buttons | Contour Lines, Encyclopedia, Followed Citizens, Event Journal, Chirper | Keep in place |
| Mod Buttons | Road Builder, Platter, Traffic, Find It Search, Find It Picker, Network Tools, Traffic Lights Enhancement | Keep in place |

The **Mod Buttons** dropdowns are available for mods that loaded with the current playset. A missing or inactive mod has a grayed-out dropdown that shows **Keep in place**. Both Find It dropdowns share the same availability. Saved placements return the next time their mod loads.

Game UI Tweaks saves preferences separately from city saves. New installations start with **Keep in place** for every toolbar button. Each category has its own reset button at the bottom. **Reset Vanilla Buttons** and **Reset Mod Buttons** restore the original placements for their respective buttons. **Reset Unified Road Tools** applies the defaults listed below. **Reset Snapping Defaults** checks all eight snapping options. Each reset applies and saves only its category's defaults. Existing saved choices carry over. The Traffic entry controls the cone icon from Traffic by krzychu124. Traffic Lights Enhancement has its own entry for the signal icon. Each Find It choice removes its own desktop toolbar divider when its button moves or is hidden.

## Vegetation Tools

**Hide Min/Max Slope** removes Tree Controller's **Min Slope** and **Max Slope** rows from the desktop placement panel. The surrounding rows close the gap immediately. The current slope limits still apply. The toggle starts off, and **Reset Vegetation Tools** restores that default.

The toggle is greyed out when Tree Controller is missing or disabled in the active playset. The saved choice takes effect again when Tree Controller loads.

## Unified Road Tools

These checkboxes apply to the desktop placement panel for roads, pedestrian paths, standalone bike paths, and leisure piers. Changes apply in the current city.

1. **Toggle Unification** applies the choices below. It starts on. Turning it off restores the game's original layout and any Anarchy rows. The individual choices stay saved and are greyed out while the master switch is off.
2. **Combine Snapping & Parallel Tool Row** puts Parallel Mode last in the renamed **Options** row where the game offers it. Original offset controls appear in **Parallel Options** immediately below when Parallel Mode is active. This starts on.
3. **Disable Snap All Button** hides the game's Snap All star in either the **Snapping** or **Options** row. It starts off, so the star is shown by default where the game offers it. Existing choices retain their prior effect.
4. **Hide Pack Row** hides the Pack row when checked. It also collapses the empty panel when Roads first opens, before you select an asset. This starts off.
5. **Collapse Anarchy Options** starts on and takes effect when Anarchy is active and **Toggle Unification** is on. The **Anarchy Options** row uses native **L**, **R**, and **G** tool buttons for Anarchy's **Left**, **Right**, and **General** sections. The letters use the game's UI font and text scale and match the white Parallel Mode icon. Open or close each available section independently. When several are open, they stay in Anarchy's original order.

## Snapping Defaults

The **Snapping Defaults** section has eight checkboxes, all checked initially. A checked option starts on. An unchecked option starts off.

- Snap to existing geometry
- Snap to zoning cell length
- Snap to 90 degree angles
- Snap to the sides of a building
- Snap to shoreline
- Snap to nearby geometry
- Snap to guide lines
- Snap to zone grid

The defaults apply after loading a city when you first use each available control in a road, pedestrian path, standalone bike path, or leisure pier category. The game determines which snapping options each asset and placement mode allows. You can use the toolbar to make temporary changes for the loaded city. If you change a default in Options, that choice updates the next time the corresponding control is available. These defaults also work with **Toggle Unification** off.

Version 1.3.2 is the first public release under the name Game UI Tweaks.
Version 1.3.1 disables the dropdowns for inactive mods while preserving their saved placements.
Version 1.3.0 renames UI Cleaner to UI Improvements and adds snapping defaults.
Version 1.2.1 updates the **Hide Pack Row** label and description.
Version 1.2.0 incorporates Road Options UI Adjuster into UI Cleaner. Disable the standalone Road Options UI Adjuster so these settings control the layout.

Version 1.1.1 adds **Reset Settings** to the Options page.
Version 1.1.0 adds Chirper, Network Tools, and Traffic Lights Enhancement and changes every default to **Keep in place**.

## How it works

- [Native/Setting.cs](Native/Setting.cs) defines the native settings groups and their reset buttons. Startup defaults and the reset buttons share the same per-category methods. The game disables the individual road layout checkboxes using `AreRoadOptionsDisabled`. The `UICleaner` module ID and settings asset path preserve existing installs and preferences. [Native/SettingsBindings.cs](Native/SettingsBindings.cs) publishes integer placements and boolean road layout settings when Options applies a change. `KeepInPlace = 0`, `MoveToUniversalMods = 1`, and `Hide = 2` match the `Placement` enum in [src/menu.tsx](src/menu.tsx).
- [src/menu.tsx](src/menu.tsx) registers entries in the game's `UniversalModMenu` hook. Each original UI control supplies its current action and state while set to Move. Selecting an entry closes the Universal Mods panel and invokes that action.
- [src/contour-lines.tsx](src/contour-lines.tsx) removes the `ContourLineToggle` and its divider from the matching desktop navigation group. The replacement uses the game's `contourMode$` and `setContourMode` bindings. The original navigation group's shortcut scope is preserved.
- [src/encyclopedia.tsx](src/encyclopedia.tsx) matches `Advisor.svg` beside the pause-menu gear. It collapses the surrounding layout item, reuses the original panel action, and leaves the game's Advisor shortcut available.
- [src/right-menu.tsx](src/right-menu.tsx) matches the Chirper, Followed Citizens, and Event Journal tutorial targets by icon and shortcut. It preserves their original callbacks, unlock states, sounds, and shortcuts. Chirper's wrapper becomes an out-of-flow anchor when its button is removed, so automatic chirp popups can still appear and be clicked.
- [src/mod-buttons.tsx](src/mod-buttons.tsx) matches the loaded mods' shared UI buttons by icon and toolbar location. The original mod still owns its tool or panel, and its hotkeys stay registered. Traffic retains a zero-width anchor for its tool picker. Find It's divider is only collapsed when the mod recognizes its exact toolbar button and following divider.
- The native settings check the game's initialized `ModManager` for loaded assemblies. Each mod dropdown reads an effective placement, which is **Keep in place** while that mod is inactive. The game serializes the original stored placement property and excludes the dropdown property. Availability also governs the placement sent to the UI module.
- [Native/RoadScopeBindings.cs](Native/RoadScopeBindings.cs) reads the active network placement prefab. [src/road-options.tsx](src/road-options.tsx) matches the desktop Pack, Snapping, and Parallel Mode sections by localization component identity. It reuses the original navigation groups, toggle, and offset controls. Its visibility hook suppresses the empty desktop panel only when Pack is hidden and Roads is open with the default tool.
- [src/anarchy-options.tsx](src/anarchy-options.tsx) matches Anarchy's original localized section titles and upgrade icon props in the desktop tool panel. It preserves the original row components and only renders each row when expanded. The expansion controls use the game's `ToolButton` and [styles for the letter icons](src/anarchy-options.module.scss). The native setting uses the loaded-mod check for the `Anarchy` assembly.
- The road scope system seeds `NetToolSystem.selectedSnap` before the game's tool UI publishes the selection. It intersects the configurable flags with both masks from `GetAvailableSnapMask` to limit changes to controls the game exposes. It tracks initialized flags by `UIObjectData.m_Group`, the same category used by the game's temporary snapping preferences. A city load clears that tracking, and a settings edit invalidates only the affected flags. Contour line display is a separate control.

- [src/vegetation-options.tsx](src/vegetation-options.tsx) matches Tree Controller's localized slope labels and numeric control props in the desktop tool panel. It was checked against the installed Paradox Mods package `75993_32`. If Tree Controller changes these rows, inspect its `Tree_Controller.mjs` for the slope localization keys and Section children. The hook leaves slope values and Tree Controller's own visibility rules in place.

## Rebuild and install

Use Node.js 18 or later and the official Cities: Skylines II modding toolchain. The native build uses the .NET Framework 4.8 targeting pack. Run these commands from the project folder in PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
dotnet build .\Native\UICleaner.csproj -c Release
```

Visual Studio MSBuild with `/restore /p:Configuration=Release` also builds the native project. The UI files stage in `build`, and the postprocessed native files stage in `build\native\UICleaner`.

Close the game before installing. Install Game UI Tweaks in its existing `UICleaner` folder. Move the replaced local mod folders `RemoveContourLinesButton`, `UniversalModButtonSupport`, and `RoadOptionsUIAdjuster` out of the game's active `Mods` directory if present.

```powershell
$destination = Join-Path $env:CSII_LOCALMODSPATH 'UICleaner'
New-Item -ItemType Directory -Path $destination -Force | Out-Null
Copy-Item -LiteralPath '.\build\UICleaner.mjs', '.\build\UICleaner.css' -Destination $destination -ErrorAction Stop
Get-ChildItem -LiteralPath '.\build\native\UICleaner' -File |
    Copy-Item -Destination $destination -ErrorAction Stop
```

## Maintenance

Update this README with each release. Record changed choices, defaults, UI hooks, and tested versions.

- This build targets Cities: Skylines II 1.6.4f1, Road Builder 0.8.0 (Paradox Mods 87190), Platter 1.6.4 (125278), Traffic 0.2.13 (80095), Find It 2.0 (77240), Network Tools 1.6.0 (133736), and Traffic Lights Enhancement 1.2.0.0 (128911). The desktop Contour Lines hook covers both desktop toolbar layouts.
- Check `UICleaner.log`, `Modding.log`, and `UI.log` under `%CSII_USERDATAPATH%\Logs` for Options registration, loaded modules, and UI errors.
- Inspect `%CSII_INSTALLATIONPATH%\Cities2_Data\Content\Game\UI\index.js` for the `UniversalModMenu` append hook and the registry paths used by the vanilla handlers. In the right-menu module, `chirperPanelButton` is beside the popup component within `chirperPopupAnchor`. Match registry classes dynamically where the game supplies them.
- Inspect updated mod bundles in `%CSII_USERDATAPATH%\.cache\Mods\pdx_mods`. Follow the `GameTopLeft` append for Road Builder, Platter, Traffic, Network Tools, and Traffic Lights Enhancement. Network Tools uses `coui://nt/Logo.svg`. Traffic Lights Enhancement uses `Media/Game/Icons/TrafficLights.svg` with `tooltipLabel: true`. Find It's `PhotoModeToggle` extension pairs `PickerPicker.svg` and `Magnifier.svg` with the toolbar's divider class.
- For each new mod button, verify the mod's loaded identity in `Modding.log` and wire an availability condition into its dropdown and effective placement binding. Use the managed assembly name for code mods and verify active module registration for UI-only mods. Share the condition for multiple buttons from one mod. Keep the saved placement distinct from the inactive **Keep in place** value.
- Test a supported mod with a saved placement, restart with it disabled in the playset, and check that its dropdown is grayed out at **Keep in place**. Save another setting, restart with the mod active again, and verify the saved placement returns.
- In a fresh city, cycle each button through all three choices and check both locations, adjacent spacing, tool actions, and configured shortcuts. Verify the original locked states in a city that has yet to unlock the right-side buttons. Check that Chirper's automatic popups still appear when its button is absent. Restart once to check preference persistence.
- Check that the Road Tools master switch restores the original layout and disables the individual controls. Turn the master on, try the star with either position of Parallel Mode, and toggle Pack before choosing a road to check the panel background. Check roads, paths, bike paths, piers, and an unrelated rail tool.
- With Anarchy 1.8.0 active, enable **Collapse Anarchy Options** and open General, Left, then Right. Check that the visible rows still read Left, Right, General and that Anarchy's controls respond. Check tool modes with fewer available rows and verify that the option is greyed out with Anarchy inactive.
- Change a setting in each category. Confirm each reset button appears last in its category and restores only that category's defaults. Restart once to check that the settings were saved.
- Check all snapping toggles, uncheck one, then load a city. Verify the initial snapping controls on a road and each supported category. Change a snap button during building and switch categories and back to verify the temporary selection persists during the city. Reload to verify saved defaults return. Confirm that forced snapping options and unrelated tools follow the game's behavior.
