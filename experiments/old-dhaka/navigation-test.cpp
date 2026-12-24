// Standalone regression for the same C++ logic called by the Unreal controller.
#include "Unreal/Source/DhakaCompare/TeaWalk.h"
#include <cassert>
#include <fstream>
#include <iostream>
#include <vector>

using namespace TeaWalk;
int main(){
    Street s;
    std::ifstream start("Unreal/Content/CompareData/start.txt");
    int price=0;
    assert(start >> s.spawn.x >> s.spawn.z >> s.yaw >> s.entrance.x >> s.entrance.z >> price);
    assert(price==20);
    std::ifstream grid("Unreal/Content/CompareData/walk.bin",std::ios::binary);
    std::vector<std::uint8_t> bytes(Street::Side*Street::Side);
    assert(grid.read(reinterpret_cast<char*>(bytes.data()),bytes.size()));
    s.cells=bytes.data();
    assert(s.clear(s.spawn));
    assert(!s.clear({-6.017,-9.108})); // Tea shop wall
    assert(!s.clear({31,0}));
    for(int fps:{20,30,60,120}){
        Session p;
        p.reset(s);
        auto move=[&](int frames,int forward,int right){
            for(int i=0;i<frames;i++){
                p.move(s,1./fps,forward,right,0);
                if(!p.inside) assert(s.clear(p.pos));
            }
        };
        assert(p.use(s,price)==Action::None);
        assert(p.bearing(s)>.25&&p.bearing(s)<.95);
        p.yaw+=p.bearing(s);
        assert(std::abs(p.bearing(s))<1.e-6);
        p.reset(s);
        move(4*fps,1,-1);
        assert(p.nearDoor(s));
        p.reset(s);
        move(int(3.6*fps),1,0);
        move(int(1.35*fps),0,-1);
        const auto before=p.pos;
        std::cout << fps << " Hz: reached " << distance(before,s.entrance) << "m from the entrance\n";
        assert(p.use(s,price)==Action::Enter);
        assert(p.use(s,price)==Action::None);
        move(fps,1,0);
        assert(p.use(s,price)==Action::Greeting);
        const auto at=p.pos;
        move(fps,0,-1);
        assert(distance(at,p.pos)<1.e-6);
        assert(p.use(s,price)==Action::Buy && p.cash==1230 && p.cups==1);
        assert(p.back()==Action::Closed);
        move(2*fps,-1,0);
        assert(p.use(s,price)==Action::Leave && distance(before,p.pos)==0);
        assert(p.use(s,price)==Action::Enter);
        move(fps,1,0);
        assert(p.use(s,price)==Action::Greeting);
        p.cash=19;
        assert(p.use(s,price)==Action::NoCash && p.cash==19);
        p.reset(s);
        assert(!p.inside && !p.atCounter && p.cash==1250 && p.cups==0);
        move(27*fps,1,0);
        assert(p.pos.z>=-30.05 && s.clear(p.pos));
    }
    std::cout << "Walk, door, tea purchase, exit and reset passed.\n";
}
