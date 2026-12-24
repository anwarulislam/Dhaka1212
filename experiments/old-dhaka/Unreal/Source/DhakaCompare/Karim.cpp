#include "Karim.h"

#include "Components/StaticMeshComponent.h"
#include "Engine/Engine.h"
#include "Engine/StaticMeshActor.h"
#include "Materials/Material.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

bool FKarim::ReadRig(TArray<int32>& Indices, TArray<FColor>& Colors)
{
    // DHA1 uses little-endian, tightly packed records on both desktop targets.
    static_assert(PLATFORM_LITTLE_ENDIAN && sizeof(FBindVertex) == 60 && sizeof(FAffine) == 48);
    TArray<uint8> Data;
    const FString File = FPaths::ProjectContentDir() / TEXT("CompareData/keeper.bin");
    uint32 Header[8];
    if (!FFileHelper::LoadFileToArray(Data, *File) || Data.Num() < int32(sizeof(Header))) return false;
    FMemory::Memcpy(Header, Data.GetData(), sizeof(Header));
    const uint32 N = Header[1], Ind = Header[2], Bones = Header[3];
    if (Header[0] != 0x31414844u || !N || N > 250000 || !Ind || Ind > 1500000 || Ind % 3 ||
        !Bones || Bones > 1024 || !Header[4] || Header[4] > 240) return false;
    FPS = int32(Header[4]);
    int32 Total = 0;
    for (int32 Clip = 0; Clip < 3; ++Clip)
    {
        if (!Header[5 + Clip] || Header[5 + Clip] > 8192) return false;
        FirstFrame[Clip] = Total;
        FrameCount[Clip] = int32(Header[5 + Clip]);
        Total += FrameCount[Clip];
    }
    const int32 Matrices = Total * int32(Bones);
    const SIZE_T VertexBytes = N * sizeof(FBindVertex), IndexBytes = Ind * sizeof(int32);
    const SIZE_T PoseBytes = Matrices * sizeof(FAffine);
    if (sizeof(Header) + VertexBytes + IndexBytes + PoseBytes != SIZE_T(Data.Num())) return false;
    const uint8* Source = Data.GetData() + sizeof(Header);
    Vertices.SetNumUninitialized(int32(N));
    Indices.SetNumUninitialized(int32(Ind));
    Animation.SetNumUninitialized(Matrices);
    FMemory::Memcpy(Vertices.GetData(), Source, VertexBytes);
    FMemory::Memcpy(Indices.GetData(), Source + VertexBytes, IndexBytes);
    FMemory::Memcpy(Animation.GetData(), Source + VertexBytes + IndexBytes, PoseBytes);

    // Preserve glTF triangle order as Interchange does for the static room.
    for (int32 Index : Indices) if (!Vertices.IsValidIndex(Index)) return false;
    for (const FAffine& Matrix : Animation)
        for (float V : Matrix.M) if (!FMath::IsFinite(V) || FMath::Abs(V) > 100.f) return false;
    Colors.Reserve(Vertices.Num());
    for (FBindVertex& Vertex : Vertices)
    {
        for (int32 K = 0; K < 3; ++K)
        {
            if (!FMath::IsFinite(Vertex.Position[K]) || FMath::Abs(Vertex.Position[K]) > 100.f ||
                !FMath::IsFinite(Vertex.Normal[K]) || FMath::Abs(Vertex.Normal[K]) > 2.f ||
                !FMath::IsFinite(Vertex.RGB[K])) return false;
        }
        float Sum = 0.f;
        for (int32 K = 0; K < 4; ++K)
        {
            if (Vertex.Joint[K] >= Bones || !FMath::IsFinite(Vertex.Weight[K]) ||
                Vertex.Weight[K] < 0.f || Vertex.Weight[K] > 1.001f) return false;
            Sum += Vertex.Weight[K];
        }
        if (FMath::Abs(Sum - 1.f) > .01f) return false;
        for (float& Weight : Vertex.Weight) Weight /= Sum;
        // Match the room's linear COLOR_0 bytes, without a second sRGB conversion.
        Colors.Add(FLinearColor(Vertex.RGB[0], Vertex.RGB[1], Vertex.RGB[2]).ToFColor(false));
    }
    Palette.SetNumUninitialized(int32(Bones));
    Positions.SetNumUninitialized(Vertices.Num());
    Normals.SetNumUninitialized(Vertices.Num());
    RestPositions.SetNumUninitialized(Vertices.Num());
    Tangents.SetNum(Vertices.Num());
    return true;
}

bool FKarim::Init(AStaticMeshActor* Tea)
{
    if (!IsValid(Tea)) return false;
    Hidden.Reset(LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Compare/Tea/Shaders/M_KeeperHidden.M_KeeperHidden")));
    if (!Hidden.IsValid() || Hidden->GetBlendMode() != BLEND_Masked) return false;
    UStaticMeshComponent* Room = Tea->GetStaticMeshComponent();
    if (!IsValid(Room) || !Room->IsRegistered()) return false;
    if (LiveMesh.IsValid()) return RoomMesh.Get() == Room;
    Slot = Room->GetMaterialIndex(TEXT("DhakaTea_M_0021"));
    if (Slot == INDEX_NONE)
    {
        for (int32 I = 0; I < Room->GetNumMaterials(); ++I)
        {
            const UMaterialInterface* Candidate = Room->GetMaterial(I);
            if (Candidate && Candidate->GetFName() == FName(TEXT("M_DhakaTea_M_0021")))
            {
                Slot = I;
                break;
            }
        }
    }
    UMaterialInterface* Original = Slot != INDEX_NONE ? Room->GetMaterial(Slot) : nullptr;
    if (!IsValid(Original)) return false;

    TArray<int32> Indices;
    TArray<FColor> Colors;
    if (!ReadRig(Indices, Colors))
    {
        UE_LOG(LogTemp, Warning, TEXT("Karim: missing or invalid CompareData/keeper.bin. Keeping baked character."));
        return false;
    }
    PreviousClip = INDEX_NONE;
    PoseChanges = 0;
    MaxMotionCm = 0.f;
    Skin(0, 0.);

    UProceduralMeshComponent* Mesh = NewObject<UProceduralMeshComponent>(Tea, NAME_None, RF_Transient);
    Mesh->SetMobility(EComponentMobility::Movable);
    Mesh->SetCanEverAffectNavigation(false);
    Mesh->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Mesh->SetGenerateOverlapEvents(false);
    Mesh->SetupAttachment(Room);
    // Skin() already maps to UE axes. Only inherit the room's translation,
    // never the extra yaw Interchange needed for the static mesh.
    Mesh->SetAbsolute(false, true, true);
    Mesh->SetRelativeTransform(FTransform::Identity);
    Mesh->CreateMeshSection(0, Positions, Indices, Normals, {}, Colors, Tangents, false);
    Mesh->SetMaterial(0, Original);
    Tea->AddInstanceComponent(Mesh);
    Mesh->RegisterComponent();
    if (!Mesh->IsRegistered())
    {
        Mesh->DestroyComponent();
        return false;
    }
    RoomMesh = Room;
    LiveMesh = Mesh;
    SetLive(true);
    return true;
}

void FKarim::SetLive(bool bLive)
{
    UStaticMeshComponent* Room = RoomMesh.Get();
    UProceduralMeshComponent* Mesh = LiveMesh.Get();
    if (!Room || !Mesh) return;
    UMaterialInterface* Material = Mesh->GetMaterial(0);
    if (bLive && Hidden.IsValid())
        Material = Hidden.Get();
    else
        bLive = false;
    Room->SetMaterial(Slot, Material);
    Mesh->SetVisibility(bLive);
}

bool FKarim::Update(int32 Clip, double ClipSeconds)
{
    UProceduralMeshComponent* Mesh = LiveMesh.Get();
    if (!Mesh || !RoomMesh.IsValid() || Clip < 0 || Clip >= 3 || !FMath::IsFinite(ClipSeconds)) return false;
    const double Time = FMath::Max(ClipSeconds, 0.);
    const double Frame = Clip == 0
        ? FMath::Fmod(Time, double(FrameCount[0]) / FPS) * FPS
        : FMath::Min(Time * FPS, double(FrameCount[Clip] - 1));
    if (Clip == PreviousClip && Frame == PreviousFrame) return true;
    if (Skin(Clip, Frame))
        Mesh->UpdateMeshSection(0, Positions, Normals, {}, {}, Tangents);
    return true;
}

bool FKarim::Skin(int32 Clip, double Frame)
{
    const bool bInitial = PreviousClip == INDEX_NONE;
    const int32 Last = FrameCount[Clip] - 1;
    const int32 A = FMath::Min(int32(Frame), Last);
    const int32 B = A < Last ? A + 1 : (Clip == 0 ? 0 : A);
    const float Alpha = float(Frame - A);
    const int32 StartA = (FirstFrame[Clip] + A) * Palette.Num();
    const int32 StartB = (FirstFrame[Clip] + B) * Palette.Num();
    for (int32 I = 0; I < Palette.Num(); ++I)
    {
        const float* From = Animation[StartA + I].M;
        const float* To = Animation[StartB + I].M;
        float* Out = Palette[I].M;
        for (int32 K = 0; K < 12; ++K)
            Out[K] = From[K] + (To[K] - From[K]) * Alpha;
    }
    PreviousClip = Clip;
    PreviousFrame = Frame;

    float MaxDistanceSq = 0.f;
    bool bChanged = false;
    for (int32 I = 0; I < Vertices.Num(); ++I)
    {
        const FBindVertex& V = Vertices[I];
        const float* P = V.Position;
        const float* N = V.Normal;
        FVector3f Position(0.f), Normal(0.f);
        for (int32 J = 0; J < 4; ++J)
        {
            const float W = V.Weight[J];
            if (W == 0.f) continue;
            const float* M = Palette[V.Joint[J]].M;
            for (int32 Axis = 0; Axis < 3; ++Axis, M += 4)
            {
                Position[Axis] += W * (M[0]*P[0] + M[1]*P[1] + M[2]*P[2] + M[3]);
                Normal[Axis] += W * (M[0]*N[0] + M[1]*N[1] + M[2]*N[2]);
            }
        }
        const FVector3f Cm = FVector3f(-Position.Z, Position.X, Position.Y) * 100.f;
        const FVector3f Up = FVector3f(-Normal.Z, Normal.X, Normal.Y).GetSafeNormal(1.e-8f, FVector3f::UpVector);
        const FVector3f AxisX = FMath::Abs(Up.Z) < .95f ? FVector3f::UpVector : FVector3f::RightVector;
        Tangents[I].TangentX = FVector(FVector3f::CrossProduct(AxisX, Up).GetSafeNormal());
        Normals[I] = FVector(Up);
        if (bInitial)
            RestPositions[I] = Cm;
        else
        {
            if (!bChanged && (FVector3f(Positions[I]) - Cm).SizeSquared() > 1.e-6f) bChanged = true;
            MaxDistanceSq = FMath::Max(MaxDistanceSq, (RestPositions[I] - Cm).SizeSquared());
        }
        Positions[I] = FVector(Cm);
    }
    if (bChanged) ++PoseChanges;
    MaxMotionCm = FMath::Max(MaxMotionCm, FMath::Sqrt(MaxDistanceSq));
    return bChanged;
}
