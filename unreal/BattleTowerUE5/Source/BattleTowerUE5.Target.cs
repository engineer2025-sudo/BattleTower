using UnrealBuildTool;
using System.Collections.Generic;

public class BattleTowerUE5Target : TargetRules
{
    public BattleTowerUE5Target(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_4;
        ExtraModuleNames.Add("BattleTowerUE5");
    }
}
