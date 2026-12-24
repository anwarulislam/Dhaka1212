#include "DhakaCompare.h"

#include "Camera/CameraActor.h"
#include "Camera/CameraComponent.h"
#include "Components/AudioComponent.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/PointLightComponent.h"
#include "Components/SkyLightComponent.h"
#include "Components/StaticMeshComponent.h"
#include "Engine/Canvas.h"
#include "Engine/DirectionalLight.h"
#include "Engine/PointLight.h"
#include "Engine/SkyLight.h"
#include "Engine/StaticMeshActor.h"
#include "Engine/World.h"
#include "EngineUtils.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/PlayerInput.h"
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
    auto* Player=Cast<ADhakaWalkController>(GetOwningPlayerController());
    if (!Canvas || !Player || Player->bMeasuring) return;
    const auto& Walk=Player->Walk;
    const float S=FMath::Max(.48f,FMath::Min(Canvas->SizeX/1152.f,Canvas->SizeY/648.f));
    const float W=Canvas->SizeX/S,H=Canvas->SizeY/S;
    const FLinearColor Ink(.006f,.019f,.022f,.91f),Gold(1,.64f,.16f),Pale(.84f,.92f,.89f),Mint(.20f,.91f,.69f);
    auto Box=[&](float X,float Y,float Width,float Height,FLinearColor Color){
        DrawRect(Color,S*X,S*Y,S*Width,S*Height);
    };
    auto Label=[&](float X,float Y,const FString& Text,FLinearColor Color,float Size=1.f){
        DrawText(Text,Color,S*X,S*Y,nullptr,S*Size);
    };
    auto WidthOf=[&](const FString& Text,float Size){
        float Width,Height;
        GetTextSize(Text,Width,Height,nullptr,Size);
        return Width;
    };
    Box(22,21,195,49,Ink);
    Box(22,21,3,49,Mint);
    Label(36,28,TEXT("DHAKA 1212     /     OLD DHAKA"),Gold,.97f);
    Label(36,45,Walk.inside?TEXT("Haji Tea House"):TEXT("Tatibazar"),Pale,1.23f);
    Box(W-192,21,170,38,Ink);
    Label(W-179,32,FString::Printf(TEXT("Tk  %d"),Walk.cash),Gold,1.19f);
    Box(W-102,30,1,19,FLinearColor(.11f,.2f,.19f));
    Label(W-88,33,FString::Printf(TEXT("TEA    %02d"),Walk.cups),Mint);

    // Mark the actual entrance. A relative bearing still guides the player
    // after turning away or looking down a side street.
    if(!Walk.inside&&!Walk.nearDoor(Player->Map)){
        const auto Door=Player->Map.entrance;
        FVector2D Screen;
        const bool Visible=Player->ProjectWorldLocationToScreen(WorldPos(Door.x,2.12,Door.z),Screen,true);
        if(Visible&&Screen.X>65*S&&Screen.X<(W-65)*S&&Screen.Y>116*S&&Screen.Y<(H-116)*S){
            const float X=Screen.X/S,Y=Screen.Y/S;
            const float Width=WidthOf(Player->Prompt,1.f)+24;
            Box(X-Width/2,Y-41,Width,25,Ink);
            Label(X-Width/2+12,Y-35,Player->Prompt,Gold);
            for(int I=0;I<2;I++){
                const int D=I?-1:1;
                DrawLine(S*(X+7*D),S*(Y-10),S*X,S*(Y-3),Gold,2.5f*S);
            }
        }
    }
    const float CaptionWidth=WidthOf(Player->Caption,1.21f)+34;
    if(!Player->Caption.IsEmpty()){
        Box((W-CaptionWidth)/2,H-113,CaptionWidth,36,Ink);
        Label((W-CaptionWidth)/2+17,H-104,Player->Caption,Pale,1.21f);
    }
    const FString Keys=Walk.atCounter?TEXT("Q    Step back"):Walk.inside?TEXT("Q    Return to street"):TEXT("WASD    Walk      /      Mouse    Look");
    const float HelpWidth=WidthOf(Keys,1.f)+24;
    Box(22,H-53,HelpWidth,30,Ink);
    Label(34,H-45,Keys,Pale);
    Box(W-181,H-53,159,30,Ink);
    Label(W-169,H-45,TEXT("R    Reset      /      Esc    Quit"),Pale);

    const bool Use=Walk.inside?(Walk.atCounter||Walk.nearCounter()||Walk.nearExit()):Walk.nearDoor(Player->Map);
    if(Use||Walk.inside||!Player->Caption.IsEmpty()){
        const float Width=WidthOf(Player->Prompt,1.2f)+(Use?62:34),X=(W-Width)/2;
        Box(X,H-60,Width,42,Ink);
        if(Use){
            Box(X+9,H-52,26,26,Gold);
            Label(X+18,H-48,TEXT("E"),Ink,1.22f);
        }
        Label(X+(Use?45:17),H-48,Player->Prompt,Pale,1.2f);
    }else{
        const float Width=WidthOf(Player->Bearing,1.12f)+32;
        Box((W-Width)/2,H-56,Width,34,Ink);
        Label((W-Width)/2+16,H-47,Player->Bearing,Gold,1.12f);
    }
    if(Player->Smoke.IsSet()){
        Player->Smoke->LastPrompt=Player->Prompt;
        Player->Smoke->LastCaption=Player->Caption;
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
    if(Smoke.IsSet()){FinishSmoke(Reason);return;}
    if(bAuto||bReplay) FPlatformMisc::RequestExitWithStatus(false,1,TEXT("DhakaCompare failure"));
}

void ADhakaWalkController::BeginPlay()
{
    Super::BeginPlay();
    bAuto=FParse::Param(FCommandLine::Get(),TEXT("DhakaBenchmark"));
    bReplay=FParse::Param(FCommandLine::Get(),TEXT("DhakaReplay"));
    if(FParse::Param(FCommandLine::Get(),TEXT("DhakaSmoke")))Smoke.Emplace();
    OutputFolder=FPaths::ProjectSavedDir();
    FParse::Value(FCommandLine::Get(),TEXT("DhakaOutput="),OutputFolder);
    IFileManager::Get().MakeDirectory(*OutputFolder,true);
    if(int32(Smoke.IsSet())+int32(bAuto)+int32(bReplay)>1){Fail(TEXT("Run one automation mode at a time."));return;}
    if (!LoadTest()){Fail(TEXT("Missing or invalid comparison data. Run prepare.mjs."));return;}
    auto* World=GetWorld();
    for(TActorIterator<AActor> It(World);It;++It){
        if(It->ActorHasTag(TEXT("Street"))) Street.Add(*It);
        if(It->ActorHasTag(TEXT("Tea"))){
            It->SetActorEnableCollision(false);
            It->AddActorWorldOffset(TeaShift);
            Room.Add(*It);
            if(!bAuto && !bHasKeeper){
                if(auto* Tea=Cast<AStaticMeshActor>(*It)){
                    bHasKeeper=Keeper.Init(Tea);
                }
            }
        }
    }
    if(Street.IsEmpty()||Room.IsEmpty()){Fail(TEXT("Missing imported scenes. Run import_unreal.py."));return;}
    if(!bAuto&&!bHasKeeper){
        UE_LOG(LogTemp,Warning,TEXT("DHAKA animation unavailable. Using original mesh."));
        if(Smoke.IsSet()||bReplay){Fail(TEXT("Could not animate the tea seller."));return;}
    }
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
    IdleStart=PlayClock();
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

double ADhakaWalkController::PlayClock()const
{
    return bReplay?FMath::Max(ReplayFrame,0)/30.:FPlatformTime::Seconds();
}

void ADhakaWalkController::FreeView()
{
    ShowTea(Walk.inside);
    if(Walk.inside&&bHasKeeper){
        const double Now=PlayClock();
        if(Now>ClipEnd||!Walk.atCounter)LiveClip=0;
        double Clock=LiveClip?Now-ClipStart:Now-IdleStart;
        // Never let the lips lead an audio device that is still buffering.
        if(LiveClip&&IsValid(Speaker.Get())){
            if(auto* Wave=Cast<USoundWaveProcedural>(Speaker->GetSound())){
                const int32 Remaining=Wave->GetAvailableAudioByteCount();
                if(Remaining>0)Clock=FMath::Clamp(double(Wave->Duration)-Remaining/48000.,0.,Clock);
            }
        }
        const bool Posed=Keeper.Update(LiveClip,Clock);
        if(Smoke.IsSet())Smoke->Check(TEXT("poses"),Posed);
    }
    if(Walk.atCounter){
        const auto& Counter=Phases.Last();
        PositionLens(Counter.Eyes[0],Counter.Directions[0],Counter.Fov[0]);
    }else{
        const auto Forward=FRotator(Pitch,-FMath::RadiansToDegrees(Walk.yaw),0).Vector();
        PositionLens(WorldPos(Walk.pos.x,Walk.inside?1.62:1.72,Walk.pos.z),Forward,64);
    }
    if(Walk.atCounter)Prompt=FString::Printf(TEXT("Buy milk tea    /    Tk %d"),Price);
    else if(Walk.inside)Prompt=Walk.nearExit()?TEXT("Return to Tatibazar"):
        Walk.nearCounter()?TEXT("Speak to Haji Karim"):TEXT("Walk to the counter");
    else if(Walk.nearDoor(Map))Prompt=TEXT("Enter Haji Tea House");
    else{
        Prompt=FString::Printf(TEXT("Haji Tea House    %.1f m"),TeaWalk::distance(Walk.pos,Map.entrance));
        const double Degrees=Walk.bearing(Map)*180./UE_DOUBLE_PI;
        const TCHAR* Direction=FMath::Abs(Degrees)>135?TEXT("Turn around"):
            Degrees>63?TEXT("Turn left"):Degrees>13?TEXT("Ahead left"):
            Degrees< -63?TEXT("Turn right"):Degrees< -13?TEXT("Ahead right"):TEXT("Straight ahead");
        Bearing=FString(Direction)+TEXT("    /    ")+Prompt;
    }
}

void ADhakaWalkController::Interact(TeaWalk::Action Event)
{
    using TeaWalk::Action;
    if(Speaker){Speaker->Stop(); Speaker=nullptr;}
    Caption.Empty();
    if(Event==Action::NoCash){Caption=TEXT("Not enough money for another tea.");SpeechEnd=PlayClock()+2;return;}
    if(Event!=Action::Greeting && Event!=Action::Buy)return;
    const bool Hello=Event==Action::Greeting;
    Caption=Hello?TEXT("Haji Karim    /    Come in and sit down. Fancy a cup of tea?"):TEXT("Haji Karim    /    Here you go. Careful, it's hot.");
    TArray<uint8> Samples;
    SpeechEnd=PlayClock()+3;
    if(!FFileHelper::LoadFileToArray(Samples,*Input(Hello?TEXT("hello.pcm"):TEXT("cup.pcm")))||Samples.IsEmpty())return;
    USoundWaveProcedural* Voice=NewObject<USoundWaveProcedural>(this);
    Voice->SetSampleRate(24000);
    Voice->NumChannels=1;
    Voice->Duration=Samples.Num()/48000.f;
    Voice->QueueAudio(Samples.GetData(),Samples.Num());
    if(!bReplay)Speaker=UGameplayStatics::SpawnSound2D(this,Voice);
    LiveClip=Hello?1:2;
    ClipStart=PlayClock();
    SpeechEnd=ClipStart+Voice->Duration+.2;
    ClipEnd=SpeechEnd+.2;
    if(Smoke.IsSet())Smoke->LastPoseCount=Keeper.PoseChanges;
}

bool ADhakaWalkController::ObserveSpeech()
{
    // The component must still be playing and its PCM queue must have
    // drained at least partially. A loaded file or a subtitle alone fails.
    if(!IsValid(Speaker.Get())||!Speaker->IsPlaying()||Speaker->IsVirtualized())return false;
    auto* Wave=Cast<USoundWaveProcedural>(Speaker->GetSound());
    if(!Wave||Wave->GetAvailableAudioByteCount()>=FMath::RoundToInt(Wave->Duration*48000.f))return false;
    Smoke->Check(TEXT("animation"),LiveClip==(Walk.cups==0?1:2)&&Keeper.PoseChanges>Smoke->LastPoseCount+3&&Keeper.MaxMotionCm>.05f);
    Smoke->Voices.Add(Speaker->GetAudioComponentID());
    return !Caption.IsEmpty();
}

void ADhakaWalkController::CaptureSmoke(const TCHAR* Stage, bool bExpectTea)
{
    auto& S=Smoke.GetValue();
    auto SceneVisible=[](const TArray<TWeakObjectPtr<AActor>>& Group, FName Tag, bool bVisible){
        for(const auto& Object:Group){
            auto* Model=Cast<AStaticMeshActor>(Object.Get());
            if(!Model||!Model->ActorHasTag(Tag))continue;
            auto* Mesh=Model->GetStaticMeshComponent();
            return Mesh&&Mesh->IsRegistered()&&Mesh->GetStaticMesh()&&Model->IsHidden()!=bVisible;
        }
        return false;
    };
    S.Check(bExpectTea?TEXT("interior"):TEXT("street"),
        Walk.inside==bExpectTea&&bShowingTea==bExpectTea&&
        SceneVisible(Street,TEXT("Street"),!bExpectTea)&&SceneVisible(Room,TEXT("Tea"),bExpectTea));
    const FVector Expected=(bExpectTea?TeaShift:FVector::ZeroVector)+
        (Walk.atCounter?Phases.Last().Eyes[0]:WorldPos(Walk.pos.x,bExpectTea?1.62:1.72,Walk.pos.z));
    S.Check(TEXT("camera"),GetViewTarget()==Lens.Get()&&PlayerCameraManager&&
        PlayerCameraManager->GetCameraLocation().Equals(Expected,.1));
    S.Check(TEXT("hud"),!Prompt.IsEmpty()&&S.LastPrompt==Prompt&&S.LastCaption==Caption);
    const FString Name=FString::Printf(TEXT("smoke-%s.png"),Stage);
    const FString Path=FPaths::Combine(OutputFolder,Name);
    if(FScreenshotRequest::IsScreenshotRequested()||IFileManager::Get().FileExists(*Path)){
        S.Check(TEXT("screenshots"),false);
        return;
    }
    S.Images.Add(Name);
    FScreenshotRequest::RequestScreenshot(Path,true,false);
}

void ADhakaWalkController::FinishSmoke(FString Reason)
{
    bReady=false;
    auto& S=Smoke.GetValue();
    TArray<TSharedPtr<FJsonValue>> Shots;
    S.Check(TEXT("screenshots"),S.Images.Num()==6);
    for(const FString& Name:S.Images){
        TArray<uint8> Bytes;
        const bool bPNG=FFileHelper::LoadFileToArray(Bytes,*FPaths::Combine(OutputFolder,Name))
            &&Bytes.Num()>24&&Bytes[0]==137&&Bytes[1]=='P'&&Bytes[2]=='N'&&Bytes[3]=='G';
        S.Check(TEXT("screenshots"),bPNG);
        if(bPNG)Shots.Add(MakeShared<FJsonValueString>(Name));
    }
    const auto Checks=MakeShared<FJsonObject>();
    for(const auto& Item:S.Checks){
        Checks->SetBoolField(Item.Key,Item.Value);
        if(!Item.Value&&Reason.IsEmpty())Reason=FString::Printf(TEXT("Check failed: %s"),*Item.Key);
    }
    const auto Result=MakeShared<FJsonObject>();
    Result->SetBoolField(TEXT("success"),Reason.IsEmpty());
    Result->SetObjectField(TEXT("checks"),Checks);
    Result->SetNumberField(TEXT("walletBefore"),S.WalletBefore);
    Result->SetNumberField(TEXT("walletAfter"),S.WalletAfter);
    Result->SetNumberField(TEXT("cups"),S.Cups);
    Result->SetNumberField(TEXT("price"),Price);
    Result->SetNumberField(TEXT("speechComponents"),S.Voices.Num());
    Result->SetNumberField(TEXT("poseChanges"),Keeper.PoseChanges);
    Result->SetNumberField(TEXT("maxMotionCm"),Keeper.MaxMotionCm);
    Result->SetArrayField(TEXT("screenshots"),MoveTemp(Shots));
    Result->SetStringField(TEXT("failure"),Reason);
    FString Report;
    const auto Writer=TJsonWriterFactory<>::Create(&Report);
    const FString Path=FPaths::Combine(OutputFolder,TEXT("smoke.json"));
    if(!FJsonSerializer::Serialize(Result,Writer)||
        !FFileHelper::SaveStringToFile(Report,*Path,FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)){
        Reason=TEXT("Could not save smoke.json");
    }
    if(Reason.IsEmpty()){
        UE_LOG(LogTemp,Display,TEXT("Dhaka smoke passed: %s"),*Path);
    }else{
        UE_LOG(LogTemp,Error,TEXT("Dhaka smoke failed: %s"),*Reason);
    }
    FPlatformMisc::RequestExitWithStatus(false,Reason.IsEmpty()?0:1,TEXT("DhakaSmoke"));
}

void ADhakaWalkController::TickSmoke()
{
    using TeaWalk::Action;
    auto& S=Smoke.GetValue();
    const double Now=FPlatformTime::Seconds();
    if(S.LastTick>0)S.Carry+=60.*FMath::Clamp(Now-S.LastTick,0.,.1);
    S.LastTick=Now;
    if(Now>SpeechEnd&&!Caption.IsEmpty())Interact(Action::None);
    auto Use=[this](Action Expected){
        const auto Event=Walk.use(Map,Price);
        Interact(Event);
        return Event==Expected;
    };
    // Replay navigation-test.cpp at 60 fixed substeps/second. Limit catch-up
    // to six substeps per tick, so a shader stall cannot skip a scene.
    while(S.Carry>=1.){
        S.Carry-=1.;
        const int32 N=++S.Frame;
        if(N>120&&N<=336)Walk.move(Map,1./60,1,0,0);
        if(N>336&&N<=417)Walk.move(Map,1./60,0,-1,0);
        if((N>537&&N<=597)||(N>1140&&N<=1200))Walk.move(Map,1./60,1,0,0);
        if(N>615&&N<=675)Walk.move(Map,1./60,0,-1,0);
        if(N>950&&N<=1070)Walk.move(Map,1./60,-1,0,0);
        if(!Walk.inside&&!Map.clear(Walk.pos))S.Check(TEXT("approach"),false);
        switch(N){
        case 1:
            S.WalletBefore=Walk.cash;
            S.Check(TEXT("street"),Use(Action::None)&&Walk.cash==1250&&Walk.cups==0);
            break;
        case 90: CaptureSmoke(TEXT("street"),false); break;
        case 441:
            S.Door=Walk.pos;
            S.Check(TEXT("approach"),Walk.nearDoor(Map)&&Map.clear(Walk.pos));
            CaptureSmoke(TEXT("door"),false);
            break;
        case 477: S.Check(TEXT("interior"),Use(Action::Enter)&&Use(Action::None)); break;
        case 516: CaptureSmoke(TEXT("inside"),true); break;
        case 615:
            S.Counter=Walk.pos;
            S.Check(TEXT("greeting"),Use(Action::Greeting)&&Walk.atCounter);
            break;
        case 675:
            S.Check(TEXT("greeting"),ObserveSpeech()&&TeaWalk::distance(S.Counter,Walk.pos)<1.e-6);
            CaptureSmoke(TEXT("greeting"),true);
            break;
        case 790:
            S.Check(TEXT("purchase"),Use(Action::Buy)&&Price==20&&Walk.cash==S.WalletBefore-Price&&Walk.cups==1);
            S.WalletAfter=Walk.cash;
            S.Cups=Walk.cups;
            break;
        case 850:
            S.Check(TEXT("purchase"),ObserveSpeech()&&S.Voices.Num()==2);
            CaptureSmoke(TEXT("purchase"),true);
            break;
        case 950:{
            const auto Event=Walk.back();
            Interact(Event);
            S.Check(TEXT("returned"),Event==Action::Closed);
            break;
        }
        case 1080: S.Check(TEXT("returned"),Use(Action::Leave)&&TeaWalk::distance(S.Door,Walk.pos)==0.); break;
        case 1110: CaptureSmoke(TEXT("exit"),false); break;
        case 1140: S.Check(TEXT("noCash"),Use(Action::Enter)); break;
        case 1201: S.Check(TEXT("noCash"),Use(Action::Greeting)); break;
        case 1370:
            Walk.cash=19;
            S.Check(TEXT("noCash"),Use(Action::NoCash)&&Walk.cash==19&&Walk.cups==1);
            break;
        case 1430:
            Walk.reset(Map);
            Interact(Action::None);
            S.Check(TEXT("reset"),!Walk.inside&&!Walk.atCounter&&Walk.cash==1250&&Walk.cups==0);
            break;
        case 1440:{
            // Separate navigation-only boundary probe. Leave the visible
            // controller at its reset position and never time this loop.
            auto Probe=Walk;
            for(int32 I=0;I<27*60;++I){
                Probe.move(Map,1./60,1,0,0);
                if(!Map.clear(Probe.pos))S.Check(TEXT("boundary"),false);
            }
            S.Check(TEXT("boundary"),Probe.pos.z>=-30.05&&Map.clear(Probe.pos));
            FinishSmoke(FString());
            return;
        }
        }
    }
    FreeView();
}

// An offline 30 Hz controller replay. PNG reads can block the render thread,
// so this mode never records timings and uses its own clock for speech poses.
// The two original PCM files are placed on the same timeline by reel.mjs.
void ADhakaWalkController::CaptureReplay()
{
    using TeaWalk::Action;
    if(FScreenshotRequest::IsScreenshotRequested())return;
    constexpr int32 Count=450;
    if(ReplayFrame>=Count){
        if(Walk.inside||Walk.cups!=1||Walk.cash!=1230||Keeper.PoseChanges<30){
            Fail(TEXT("The replay missed a shop interaction."));return;
        }
        if(!FFileHelper::SaveStringToFile(TEXT("450 frames"),*FPaths::Combine(OutputFolder,TEXT("replay-complete.txt")))){
            Fail(TEXT("Could not write the replay result."));return;
        }
        bReady=false;
        FPlatformMisc::RequestExitWithStatus(false,0,TEXT("DHAKA replay completed"));
        return;
    }
    const int32 N=ReplayFrame;
    if(N<0){++ReplayFrame;return;}
    auto ActionAt=[this](Action Expected){
        const auto Event=Walk.use(Map,Price);
        Interact(Event);
        if(Event==Expected)return true;
        Fail(TEXT("The replay did not reach its interaction target."));
        return false;
    };
    // Turn toward the marked door, walk up the street, then look left at
    // the shopfront. Movement goes through the same grid as keyboard input.
    if(N>=12&&N<42){
        const double X=(N-12)/30.,Y=(N-11)/30.;
        const auto Ease=[](double U){return U*U*(3.-2.*U);};
        Walk.move(Map,1./30.,0,0,.46*(Ease(Y)-Ease(X)));
    }
    if(N>=34&&N<141)Walk.move(Map,1./30.,1,0,0);
    if(N>=128&&N<151)Walk.move(Map,1./30.,0,0,.04);
    if(N==154&&!ActionAt(Action::Enter))return;
    if(N>=160&&N<199)Walk.move(Map,1./30.,1,0,0);
    if(N==210&&!ActionAt(Action::Greeting))return;
    if(N==300&&!ActionAt(Action::Buy))return;
    if(N==387||N==416)Interact(Walk.back());
    if(N>=391&&N<414)Walk.move(Map,1./30.,-1,0,0);
    if(N>=416&&N<446)Walk.move(Map,1./30.,0,0,-.04);
    if(PlayClock()>SpeechEnd&&!Caption.IsEmpty())Interact(Action::None);
    FreeView();
    const FString Name=FString::Printf(TEXT("frame-%04d.png"),N);
    const FString File=FPaths::Combine(OutputFolder,Name);
    if(IFileManager::Get().FileExists(*File)){Fail(TEXT("Cannot overwrite an existing replay."));return;}
    FScreenshotRequest::RequestScreenshot(File,true,false);
    ++ReplayFrame;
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
    else {if(bHasKeeper)Keeper.SetLive(true);FreeView();}
}

void ADhakaWalkController::PlayerTick(float DeltaTime)
{
    Super::PlayerTick(DeltaTime);
    if(!bReady)return;
    if(Smoke.IsSet()){TickSmoke();return;}
    if(bReplay){CaptureReplay();return;}
    if(!bAuto&&WasInputKeyJustPressed(EKeys::Escape)){
        FPlatformMisc::RequestExit(false,TEXT("Dhaka interactive exit"));
        return;
    }
    if (!bMeasuring && (bAuto || (IsInputKeyDown(EKeys::LeftShift)&&WasInputKeyJustPressed(EKeys::B)))){
        if(bHasKeeper)Keeper.SetLive(false);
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
    const float MouseX=PlayerInput?PlayerInput->GetRawKeyValue(EKeys::MouseX):0;
    const float MouseY=PlayerInput?PlayerInput->GetRawKeyValue(EKeys::MouseY):0;
    const double Step=FMath::Clamp(DeltaTime,0.f,.1f);
    auto Key=[this](const FKey& K){return IsInputKeyDown(K)?1.:0.;};
    const double Turn=2.4*Step*(Key(EKeys::Left)-Key(EKeys::Right))-MouseX*.003;
    if(!Walk.atCounter)Pitch=FMath::Clamp(Pitch+MouseY*.15+85.*Step*(Key(EKeys::Up)-Key(EKeys::Down)),-68.,68.);
    Walk.move(Map,DeltaTime,Key(EKeys::W)-Key(EKeys::S),Key(EKeys::D)-Key(EKeys::A),Turn);
    FreeView();
}
