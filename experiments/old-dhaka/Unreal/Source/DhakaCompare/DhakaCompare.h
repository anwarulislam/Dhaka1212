#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "GameFramework/PlayerController.h"
#include "TeaWalk.h"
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

UCLASS()
class ADhakaWalkController : public APlayerController
{
    GENERATED_BODY()
public:
    ADhakaWalkController();
    virtual void BeginPlay() override;
    virtual void PlayerTick(float DeltaTime) override;
    FString Prompt, Caption;
    bool bMeasuring = false;

private:
    UPROPERTY() TObjectPtr<ACameraActor> Lens;
    UPROPERTY() TObjectPtr<UAudioComponent> Speaker;
    TArray<TWeakObjectPtr<AActor>> Street, Room;
    TArray<uint8> Grid;
    TeaWalk::Street Map;
    TeaWalk::Session Walk;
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
