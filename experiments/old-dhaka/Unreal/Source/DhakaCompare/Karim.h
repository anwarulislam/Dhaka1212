#pragma once

#include "CoreMinimal.h"
#include "ProceduralMeshComponent.h"

class AStaticMeshActor;
class UStaticMeshComponent;

// Controller-owned playback for the one close-up character. The tea actor
// owns the component so it follows the room's visibility and lifetime.
struct FKarim
{
    bool Init(AStaticMeshActor* Tea);
    bool Update(int32 Clip, double ClipSeconds);
    void SetLive(bool bLive);

    int32 PoseChanges = 0;
    float MaxMotionCm = 0.f;

private:
    struct FBindVertex
    {
        float Position[3], Normal[3], RGB[3];
        uint16 Joint[4];
        float Weight[4];
    };

    struct FAffine
    {
        float M[12];
    };

    TWeakObjectPtr<UStaticMeshComponent> RoomMesh;
    TWeakObjectPtr<UProceduralMeshComponent> LiveMesh;
    TStrongObjectPtr<UMaterialInterface> Hidden;
    int32 Slot = INDEX_NONE;
    int32 FPS = 0;
    int32 FirstFrame[3] = {};
    int32 FrameCount[3] = {};
    int32 PreviousClip = INDEX_NONE;
    double PreviousFrame = -1.;

    TArray<FBindVertex> Vertices;
    TArray<FAffine> Animation, Palette;
    TArray<FVector> Positions, Normals;
    TArray<FVector3f> RestPositions;
    TArray<FProcMeshTangent> Tangents;

    bool ReadRig(TArray<int32>& Indices, TArray<FColor>& Colors);
    bool Skin(int32 Clip, double Frame);
};
