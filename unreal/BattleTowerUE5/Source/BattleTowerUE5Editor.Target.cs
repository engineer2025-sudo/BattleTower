using UnrealBuildTool;
using System.Collections.Generic;

public class BattleTowerUE5EditorTarget : TargetRules
{
    public BattleTowerUE5EditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_4;
        ExtraModuleNames.Add("BattleTowerUE5");
    }
}
