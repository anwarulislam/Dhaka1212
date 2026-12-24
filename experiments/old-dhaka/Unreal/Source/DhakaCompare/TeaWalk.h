#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>

// Local metres, +Y up, yaw zero looking along -Z. This is deliberately
// independent of the engine so the street and interactions can be replayed
// without the editor, asset importer, map or a GPU.
namespace TeaWalk {
struct Point { double x=0,z=0; };
inline double distance(Point a,Point b) { return std::hypot(a.x-b.x,a.z-b.z); }

struct Street {
    static constexpr int Side=601;
    const std::uint8_t* cells=nullptr;
    Point entrance,spawn;
    double yaw=0;
    bool clear(Point p) const {
        const int i=int(std::round(p.x*10))+Side/2,j=int(std::round(p.z*10))+Side/2;
        return i>=0 && j>=0 && i<Side && j<Side && cells && cells[j*Side+i]!=0;
    }
};
enum class Action { None,Enter,Leave,Greeting,Buy,Closed,NoCash };
struct Session {
    Point pos,outside;
    double yaw=0,outsideYaw=0;
    bool inside=false,atCounter=false;
    int cash=1250,cups=0;
    void reset(const Street& s) {
        *this=Session{};
        pos=s.spawn;
        yaw=s.yaw;
    }
    bool nearCounter()const { return distance(pos,{0,-.85})<1.58; }
    bool nearExit()const { return pos.z>2.5 && std::abs(pos.x)<1.2; }
    bool nearDoor(const Street& s)const { return distance(pos,s.entrance)<3.25; }
    double bearing(const Street& s)const {
        const double delta=std::atan2(pos.x-s.entrance.x,pos.z-s.entrance.z)-yaw;
        return std::atan2(std::sin(delta),std::cos(delta));
    }
    void move(const Street& s,double dt,double forward,double right,double turn) {
        if(atCounter)return;
        dt=std::clamp(dt,0.,.1);
        yaw+=turn;
        const double travel=dt*(inside?1.85:2.6)/std::max(1.,std::hypot(forward,right));
        const double x=travel*(right*std::cos(yaw)-forward*std::sin(yaw));
        const double z=-travel*(forward*std::cos(yaw)+right*std::sin(yaw));
        if(inside){
            pos.x=std::clamp(pos.x+x,-2.54,2.54);
            pos.z=std::clamp(pos.z+z,-.85,2.6);
            return;
        }
        const int steps=std::max(1,int(std::ceil(travel/.05)));
        for(int i=0;i<steps;i++){
            if(s.clear({pos.x+x/steps,pos.z}))pos.x+=x/steps;
            if(s.clear({pos.x,pos.z+z/steps}))pos.z+=z/steps;
        }
    }
    Action enter(){
        outside=pos;outsideYaw=yaw;inside=true;
        pos={0,2.35};yaw=0;
        return Action::Enter;
    }
    Action back(){
        if(atCounter){atCounter=false;return Action::Closed;}
        if(!inside)return Action::None;
        inside=false;pos=outside;yaw=outsideYaw;
        return Action::Leave;
    }
    Action use(const Street& s,int price){
        if(!inside)return nearDoor(s)?enter():Action::None;
        if(nearExit())return back();
        if(!nearCounter())return Action::None;
        if(!atCounter){atCounter=true;return Action::Greeting;}
        if(price<=0 || cash<price)return Action::NoCash;
        cash-=price;++cups;
        return Action::Buy;
    }
};
}
