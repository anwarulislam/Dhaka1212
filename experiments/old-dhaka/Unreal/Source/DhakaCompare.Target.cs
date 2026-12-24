using UnrealBuildTool;

public class DhakaCompareTarget : TargetRules
{
    public DhakaCompareTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Game;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("DhakaCompare");
    }
}
