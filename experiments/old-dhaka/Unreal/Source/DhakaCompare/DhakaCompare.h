#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "TeaWalk.h"
#include "Karim.h"
#include "DhakaCompare.generated.h"

class ACameraActor;
class UAudioComponent;

UCLASS()
class ADhakaCompareMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ADhakaCompareMode();
};

UCLASS()
class ADhakaCompareHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
};

struct FComparePhase
{
    FString Name;
    double Duration = 0;
    TArray<FVector> Eyes, Directions;
    TArray<float> Fov;
};

// Populated only by -DhakaSmoke. This scripted playthrough never writes
// benchmark samples or reads input from the keyboard.
struct FDhakaSmoke
{
    int32 Frame=0, WalletBefore=0, WalletAfter=0, Cups=0;
    int32 LastPoseCount=0;
    double LastTick=0, Carry=0;
    TeaWalk::Point Door, Counter;
    TArray<FString> Images;
    TSet<uint64> Voices;
    TMap<FString,bool> Checks;
    FString LastPrompt, LastCaption;

    void Check(const TCHAR* Label, bool bPass)
    {
        bool& Value=Checks.FindOrAdd(FString(Label),true);
        Value=Value&&bPass;
    }
};

UCLASS()
class ADhakaWalkController : public APlayerController
{
    GENERATED_BODY()
public:
    ADhakaWalkController();
    virtual void BeginPlay() override;
    virtual void PlayerTick(float DeltaTime) override;
    FString Prompt, Caption, Bearing;
    bool bMeasuring = false;

private:
    friend class ADhakaCompareHUD;
    TOptional<FDhakaSmoke> Smoke;
    void TickSmoke();
    bool bReplay=false;
    int32 ReplayFrame=-50;
    void CaptureReplay();
    double PlayClock()const;
    void CaptureSmoke(const TCHAR* Stage, bool bExpectTea);
    bool ObserveSpeech();
    void FinishSmoke(FString Reason);

    UPROPERTY() TObjectPtr<ACameraActor> Lens;
    UPROPERTY() TObjectPtr<UAudioComponent> Speaker;
    TArray<TWeakObjectPtr<AActor>> Street, Room;
    TArray<uint8> Grid;
    TeaWalk::Street Map;
    TeaWalk::Session Walk;
    FKarim Keeper;
    bool bHasKeeper=false;
    int32 LiveClip=0;
    double ClipStart=0, ClipEnd=0, IdleStart=0;
    double SpeechEnd = 0, Pitch = 0;
    bool bReady = false, bShowingTea = false, bAuto = false, bShot = false;
    TArray<FComparePhase> Phases;
    int32 PhaseIndex = 0;
    int32 Price = 20;
    FString Output, OutputFolder;
    double Started = 0, Previous = 0;

    bool LoadTest();
    void ShowTea(bool bTea);
    void PositionLens(FVector Eye, FVector Direction, float VerticalFov);
    void FreeView();
    void Interact(TeaWalk::Action Action);
    void Measure();
    void Fail(const FString& Reason);
};
