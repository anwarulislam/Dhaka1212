"""Who the fourteen shared faces are. Millimetres on the sculpt unless noted.

The numbers describe people, not types: a wide jaw or a round nose belongs to
one person and the neighbouring entries deliberately pull the other way.
"""
WOMAN, MAN, LARGE = 1, 0, 2
# Eye line and skull scale of each build, shared with src/human-head.js.
FRAME = {
    WOMAN: dict(scale=(1.092, 1.076, 1.052), eye=(1.61, -.083), lip=-61.46, tip=-33., ala=-41., chin=-95., eye_x=28.46, eye_y=-.48, globe=14.47),
    MAN: dict(scale=(1.103, 1.064, 1.044), eye=(1.617, -.091), lip=-71.34, tip=-38., ala=-46., chin=-107., eye_x=29.56, eye_y=-1.437, globe=14.944),
    LARGE: dict(scale=(1.169, 1.064, 1.044), eye=(1.617, -.091), lip=-71.34, tip=-38., ala=-46., chin=-107., eye_x=29.56, eye_y=-1.437, globe=14.944),
}
DEFAULT = dict(tone=0xa8704e, lips=(.80, .60, .62), brow=1., brow_y=0., brow_w=1., age=.15, beard=0., grey=0.,
    cheek=0., malar=0., jaw=0., gonial=0., chin_len=0., chin_out=0., chin_w=0., ridge=0., bridge=0., bridge_w=0.,
    tip=0., tip_y=0., nostril=0., lip_up=0., lip_low=0., mouth=0., smile=0., eye_open=0., tilt=0., hood=0., bag=0.,
    temple=0., brow_out=0., kajal=0., ear=0., skew=.4)
def person(form, **kw): return {**DEFAULT, 'form': form, **kw}

CAST = {
    # Oishi. A student debater: round cheeks, small firm chin, wide-awake eyes.
    8: person(WOMAN, tone=0xa06746, cheek=2.3, malar=.7, jaw=-2.2, gonial=-1.9, chin_len=-2.6, chin_out=.6, chin_w=-2.,
        bridge=-1.1, bridge_w=-.4, tip=-.3, tip_y=1.2, nostril=.2, lip_up=1.1, lip_low=1.1, mouth=-.9, smile=1.0,
        eye_open=1.8, tilt=.8, brow=.92, brow_y=.35, kajal=.8, age=.04, temple=.4),
}
