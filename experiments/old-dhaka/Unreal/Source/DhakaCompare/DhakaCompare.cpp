#include "DhakaCompare.h"

#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkyLightComponent.h"
#include "Engine/Canvas.h"
#include "Engine/DirectionalLight.h"
#include "Engine/PointLight.h"
#include "Engine/SkyLight.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "Kismet/GameplayStatics.h"
#include "Misc/FileHelper.h"
#include "Misc/CommandLine.h"
#include "Misc/Parse.h"
#include "HAL/FileManager.h"
#include "HAL/PlatformMisc.h"
#include "HAL/PlatformTime.h"
#include "Misc/Paths.h"
#include "Modules/ModuleManager.h"
#include "Json.h"
#include "Sound/SoundWaveProcedural.h"
#include "UnrealClient.h"

IMPLEMENT_PRIMARY_GAME_MODULE(FDefaultGameModuleImpl, DhakaCompare, "DhakaCompare");

namespace {
FString Input(const TCHAR* File)
{
    return FPaths::Combine(FPaths::ProjectContentDir(),TEXT("CompareData"),File);
}
FVector WorldPos(double X,double Y,double Z) { return FVector(-100*Z,100*X,100*Y); }
const FVector TeaShift(50000,0,0);
}

ADhakaCompareMode::ADhakaCompareMode()
{
    PlayerControllerClass=ADhakaWalkController::StaticClass();
    DefaultPawnClass=nullptr;
    HUDClass=ADhakaCompareHUD::StaticClass();
}

ADhakaWalkController::ADhakaWalkController()
{
    bAutoManageActiveCameraTarget=false;
}

void ADhakaCompareHUD::DrawHUD()
{
    Super::DrawHUD();
    const auto* Player=Cast<ADhakaWalkController>(GetOwningPlayerController());
    if (!Canvas || !Player || Player->bMeasuring) return;
    const float Scale=FMath::Clamp(Canvas->SizeX/1200.f,.85f,1.6f);
    DrawRect(FLinearColor(.012f,.033f,.035f,.92f),0,0,Canvas->SizeX,54*Scale);
    DrawText(TEXT("DHAKA 1212    /    OLD DHAKA     +     UNREAL TEST"),FLinearColor(1,.65f,.24f),18*Scale,8*Scale,nullptr,Scale);
    DrawText(Player->Prompt,FLinearColor::White,18*Scale,30*Scale,nullptr,Scale);
    if(!Player->Caption.IsEmpty()){
        DrawRect(FLinearColor(0,0,0,.82f),0,Canvas->SizeY-54*Scale,Canvas->SizeX,54*Scale);
        DrawText(Player->Caption,FLinearColor::White,18*Scale,Canvas->SizeY-37*Scale,nullptr,Scale);
    }
}

bool ADhakaWalkController::LoadTest()
{
    FString Start,Route;
    if (!FFileHelper::LoadFileToArray(Grid,*Input(TEXT("walk.bin"))) ||
        Grid.Num()!=TeaWalk::Street::Side*TeaWalk::Street::Side ||
        !FFileHelper::LoadFileToString(Start,*Input(TEXT("start.txt"))) ||
        !FFileHelper::LoadFileToString(Route,*Input(TEXT("route.json")))) return false;
    TArray<FString> Fields;
    if(Start.ParseIntoArrayWS(Fields)!=6) return false;
    Map.cells=Grid.GetData();
    Map.spawn={FCString::Atod(*Fields[0]),FCString::Atod(*Fields[1])};
    Map.yaw=FCString::Atod(*Fields[2]);
    Map.entrance={FCString::Atod(*Fields[3]),FCString::Atod(*Fields[4])};
    Price=FCString::Atoi(*Fields[5]);
    if (!Map.clear(Map.spawn) || Price<=0) return false;
    TSharedPtr<FJsonObject> Root;
    const auto Reader=TJsonReaderFactory<>::Create(Route);
    if(!FJsonSerializer::Deserialize(Reader,Root)||!Root.IsValid()) return false;
    for (const auto& Node:Root->GetArrayField(TEXT("phases"))){
        const auto Obj=Node->AsObject();
        FComparePhase& P=Phases.AddDefaulted_GetRef();
        P.Name=Obj->GetStringField(TEXT("name"));
        P.Duration=Obj->GetNumberField(TEXT("seconds"));
        for (const auto& Shot:Obj->GetArrayField(TEXT("poses"))){
            const auto& Row=Shot->AsArray();
            if (Row.Num()!=7) return false;
            P.Eyes.Add(WorldPos(Row[0]->AsNumber(),Row[1]->AsNumber(),Row[2]->AsNumber()));
            P.Directions.Add(WorldPos(Row[3]->AsNumber(),Row[4]->AsNumber(),Row[5]->AsNumber()).GetSafeNormal());
            P.Fov.Add(float(Row[6]->AsNumber()));
        }
        if (P.Eyes.IsEmpty() || P.Duration<=0) return false;
    }
    return Phases.Num()==4;
}

void ADhakaWalkController::Fail(const FString& Reason)
{
    bReady=bMeasuring=false;
    Prompt=Reason;
    UE_LOG(LogTemp,Error,TEXT("DHAKA comparison stopped: %s"),*Reason);
    if(bAuto) FPlatformMisc::RequestExitWithStatus(false,1,TEXT("DhakaCompare failure"));
}

void ADhakaWalkController::BeginPlay()
{
    Super::BeginPlay();
    bAuto=FParse::Param(FCommandLine::Get(),TEXT("DhakaBenchmark"));
    OutputFolder=FPaths::ProjectSavedDir();
    FParse::Value(FCommandLine::Get(),TEXT("DhakaOutput="),OutputFolder);
    IFileManager::Get().MakeDirectory(*OutputFolder,true);
    if (!LoadTest()){Fail(TEXT("Missing or invalid comparison data. Run prepare.mjs."));return;}
    auto* World=GetWorld();
    for(TActorIterator<AActor> It(World);It;++It){
        if(It->ActorHasTag(TEXT("Street"))) Street.Add(*It);
        if(It->ActorHasTag(TEXT("Tea"))){
            It->SetActorEnableCollision(false);
            It->AddActorWorldOffset(TeaShift);
            Room.Add(*It);
        }
    }
    if(Street.IsEmpty()||Room.IsEmpty()){Fail(TEXT("Missing imported scenes. Run import_unreal.py."));return;}
    auto* Sun=World->SpawnActor<ADirectionalLight>();
    auto* Key=CastChecked<UDirectionalLightComponent>(Sun->GetLightComponent());
    Key->SetMobility(EComponentMobility::Movable);
    Sun->SetActorRotation(FRotator(-54,32,0));
    Key->SetIntensity(4.5f);
    Key->SetLightColor(FLinearColor(1.f,.92f,.83f));
    Key->SetAtmosphereSunLight(true);
    Street.Add(Sun);
    // Hemispheric fill from a captured sky. No separate content pack needed.
    if(auto* Class=LoadClass<AActor>(nullptr,TEXT("/Script/Engine.SkyAtmosphere"))){
        if(auto* Sky=World->SpawnActor<AActor>(Class)) Street.Add(Sky);
    }
    auto* Fill=World->SpawnActor<ASkyLight>();
    auto* Ambient=Fill->GetLightComponent();
    Ambient->SetMobility(EComponentMobility::Movable);
    Ambient->SetIntensity(1.1f);
    Ambient->RecaptureSky();
    Street.Add(Fill);
    for(int I=-1;I<=1;I++){
        auto* Lamp=World->SpawnActor<APointLight>();
        auto* Light=CastChecked<UPointLightComponent>(Lamp->GetLightComponent());
        Light->SetMobility(EComponentMobility::Movable);
        Lamp->SetActorLocation(TeaShift+FVector(30+I*182,25*I,261));
        Light->SetLightColor(FLinearColor(1,.78f,.57f));
        Light->SetIntensity(1700.f);
        Light->SetAttenuationRadius(680);
        Light->SetCastShadows(I==0);
        Room.Add(Lamp);
    }
    Lens=World->SpawnActor<ACameraActor>();
    Lens->GetCameraComponent()->SetConstraintAspectRatio(false);
    SetViewTarget(Lens);
    SetInputMode(FInputModeGameOnly());
    Walk.reset(Map);
    bShowingTea=true;
    ShowTea(false);
    bReady=true;
    FreeView();
}

void ADhakaWalkController::ShowTea(bool bTea)
{
    if(bTea==bShowingTea)return;
    for (const auto& Object:Room) if(Object.IsValid())Object->SetActorHiddenInGame(!bTea);
    for (const auto& Object:Street) if(Object.IsValid())Object->SetActorHiddenInGame(bTea);
    bShowingTea=bTea;
}

void ADhakaWalkController::PositionLens(FVector Eye,FVector Direction,float VerticalFov)
{
    int32 W,H;
    GetViewportSize(W,H);
    const double Aspect=H>0?double(W)/H:16./9;
    const double Horizontal=2*FMath::RadiansToDegrees(FMath::Atan(Aspect*FMath::Tan(FMath::DegreesToRadians(double(VerticalFov)*.5))));
    Lens->GetCameraComponent()->SetFieldOfView(float(Horizontal));
    Lens->SetActorLocationAndRotation(Eye+(bShowingTea?TeaShift:FVector::ZeroVector),Direction.Rotation());
}

void ADhakaWalkController::FreeView()
{
    ShowTea(Walk.inside);
    if(Walk.atCounter){
        const auto& Counter=Phases.Last();
        PositionLens(Counter.Eyes[0],Counter.Directions[0],Counter.Fov[0]);
    }else{
        const auto Forward=FRotator(Pitch,-FMath::RadiansToDegrees(Walk.yaw),0).Vector();
        PositionLens(WorldPos(Walk.pos.x,Walk.inside?1.62:1.72,Walk.pos.z),Forward,64);
    }
    const FString Hint=Walk.atCounter?FString::Printf(TEXT("E   Buy milk tea  /  %d taka      Q   Step back"),Price):
        Walk.inside?(Walk.nearCounter()?TEXT("E   Speak to Haji Karim"):TEXT("Walk to the counter    /    Q   Return to Tatibazar")):
        Walk.nearDoor(Map)?TEXT("E   Enter Haji Tea House"):FString::Printf(TEXT("WASD   Walk     Mouse   Look     Haji Tea House   %.1f m    /    R   Reset    B   Benchmark"),TeaWalk::distance(Walk.pos,Map.entrance));
    Prompt=FString::Printf(TEXT("%s     |     Wallet    %d taka"),*Hint,Walk.cash);
}

void ADhakaWalkController::Interact(TeaWalk::Action Event)
{
    using TeaWalk::Action;
    if(Speaker){Speaker->Stop(); Speaker=nullptr;}
    Caption.Empty();
    if(Event==Action::NoCash){Caption=TEXT("Not enough money for another tea.");SpeechEnd=FPlatformTime::Seconds()+2;return;}
    if(Event!=Action::Greeting && Event!=Action::Buy)return;
    const bool Hello=Event==Action::Greeting;
    Caption=Hello?TEXT("Haji Karim    /    Come in and sit down. Fancy a cup of tea?"):TEXT("Haji Karim    /    Here you go. Careful, it's hot.");
    TArray<uint8> Samples;
    SpeechEnd=FPlatformTime::Seconds()+3;
    if(!FFileHelper::LoadFileToArray(Samples,*Input(Hello?TEXT("hello.pcm"):TEXT("cup.pcm")))||Samples.IsEmpty())return;
    USoundWaveProcedural* Voice=NewObject<USoundWaveProcedural>(this);
    Voice->SetSampleRate(24000);
    Voice->NumChannels=1;
    Voice->Duration=Samples.Num()/48000.f;
    Voice->QueueAudio(Samples.GetData(),Samples.Num());
    Speaker=UGameplayStatics::SpawnSound2D(this,Voice);
    SpeechEnd=FPlatformTime::Seconds()+Voice->Duration+.2;
}

void ADhakaWalkController::Measure()
{
    const double Now=FPlatformTime::Seconds();
    const auto& Phase=Phases[PhaseIndex];
    const double Age=Now-Started;
    const double Elapsed=Age-3;
    ShowTea(PhaseIndex>=2);
    const int32 Last=Phase.Eyes.Num()-1;
    const double Frame=FMath::Clamp(Elapsed/Phase.Duration,0.,1.)*Last;
    const int32 A=int32(Frame),B=FMath::Min(A+1,Last);
    PositionLens(FMath::Lerp(Phase.Eyes[A],Phase.Eyes[B],Frame-A),
        FMath::Lerp(Phase.Directions[A],Phase.Directions[B],Frame-A),Phase.Fov[A]);
    if(!bShot && Age>1.5 && Elapsed<-.5){
        FScreenshotRequest::RequestScreenshot(FPaths::Combine(OutputFolder,Phase.Name+TEXT(".png")),false,false,false,FIntRect(0,0,0,0),true);
        bShot=true;
    }
    if (Elapsed<0) return;
    int32 W,H;
    GetViewportSize(W,H);
    if (Previous>0) Output+=FString::Printf(TEXT("%s,%.6f,%d,%d\n"),*Phase.Name,(Now-Previous)*1000,W,H);
    Previous=Now;
    if (Elapsed<Phase.Duration) return;
    ++PhaseIndex;
    bShot=false;Previous=0;Started=Now;
    if(PhaseIndex<Phases.Num())return;
    const auto File=FPaths::Combine(OutputFolder,TEXT("unreal.csv"));
    if(!FFileHelper::SaveStringToFile(Output,*File,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)){
        Fail(TEXT("Could not save the comparison CSV."));return;
    }
    UE_LOG(LogTemp,Display,TEXT("DHAKA comparison saved to %s"),*File);
    bMeasuring=false;
    if(bAuto){
        bAuto=false;
        FPlatformMisc::RequestExitWithStatus(false,0,TEXT("DhakaCompare complete"));
    }
    else FreeView();
}

void ADhakaWalkController::PlayerTick(float DeltaTime)
{
    Super::PlayerTick(DeltaTime);
    if(!bReady)return;
    if (!bMeasuring && (bAuto || WasInputKeyJustPressed(EKeys::B))){
        Interact(TeaWalk::Action::None);
        PhaseIndex=0;Started=FPlatformTime::Seconds();Previous=0;bShot=false;
        Output=TEXT("phase,ms,width,height\n");
        bMeasuring=true;
    }
    if (bMeasuring){Measure();return;}
    if (FPlatformTime::Seconds()>SpeechEnd && !Caption.IsEmpty()) Interact(TeaWalk::Action::None);
    if (WasInputKeyJustPressed(EKeys::R)){Walk.reset(Map);Pitch=0;Interact(TeaWalk::Action::None);}
    else if (WasInputKeyJustPressed(EKeys::Q)){Interact(Walk.back());Pitch=0;}
    else if (WasInputKeyJustPressed(EKeys::E)){Interact(Walk.use(Map,Price));Pitch=0;}
    float MouseX=0,MouseY=0;
    GetInputMouseDelta(MouseX,MouseY);
    auto Key=[this](const FKey& K){return IsInputKeyDown(K)?1.:0.;};
    const double Turn=2.4*DeltaTime*(Key(EKeys::Left)-Key(EKeys::Right))-MouseX*.003;
    if(!Walk.atCounter)Pitch=FMath::Clamp(Pitch+MouseY*.15,-68.,68.);
    Walk.move(Map,DeltaTime,Key(EKeys::W)-Key(EKeys::S),Key(EKeys::D)-Key(EKeys::A),Turn);
    FreeView();
}
