using UnrealBuildTool;

public class DhakaCompareEditorTarget : TargetRules
{
    public DhakaCompareEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.Latest;
        IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
        ExtraModuleNames.Add("DhakaCompare");
    }
}
