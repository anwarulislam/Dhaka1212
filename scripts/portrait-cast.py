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
BUST = {  # height, half width, half depth, middle: neck, trapezius, collarbones, shoulder, top of the chest
    WOMAN: [(1.468, .0550, .0560, -.0135), (1.452, .0590, .0580, -.0125), (1.439, .0720, .0605, -.0105), (1.427, .0950, .0660, -.0085), (1.413, .1210, .0750, -.0080), (1.396, .1430, .0850, -.0080), (1.370, .1540, .0960, -.0085), (1.345, .1560, .1020, -.0090)],
    MAN: [(1.468, .0610, .0620, -.0135), (1.453, .0660, .0640, -.0125), (1.441, .0820, .0665, -.0100), (1.429, .1120, .0730, -.0080), (1.416, .1430, .0840, -.0080), (1.400, .1690, .0950, -.0080), (1.372, .1820, .1060, -.0080), (1.345, .1840, .1120, -.0080)],
    LARGE: [(1.468, .0700, .0680, -.0135), (1.453, .0760, .0700, -.0125), (1.441, .0950, .0730, -.0100), (1.429, .1280, .0810, -.0080), (1.416, .1630, .0940, -.0080), (1.400, .1920, .1070, -.0080), (1.372, .2060, .1190, -.0080), (1.345, .2080, .1270, -.0080)],
}
DEFAULT = dict(tone=0xa8704e, lips=(.80, .60, .62), brow=1., brow_y=0., brow_w=1., age=.15, beard=0., grey=0.,
    cheek=0., malar=0., jaw=0., gonial=0., chin_len=0., chin_out=0., chin_w=0., ridge=0., bridge=0., bridge_w=0.,
    tip=0., tip_y=0., nostril=0., lip_up=0., lip_low=0., mouth=0., smile=0., eye_open=0., tilt=0., hood=0., bag=0., scar=0,
    temple=0., brow_out=0., kajal=0., ear=0., skew=.4)
def person(form, **kw): return {**DEFAULT, 'form': form, **kw}

CAST = {
    # Rafi. Mid twenties, lean, a day of stubble and an old scar on one cheek.
    0: person(MAN, tone=0x925b3a, cheek=-.7, malar=1.1, jaw=.9, gonial=1.7, chin_len=1.3, chin_out=1.3, chin_w=.4, bridge=1.0, tip=.1, tip_y=.6, nostril=.2,
        lip_up=.5, lip_low=.7, smile=.7, eye_open=.8, tilt=.5, brow=1.12, brow_y=-.2, ridge=.5, beard=.36, age=.10, scar=1),
    # Nila. A photographer: long eyes drawn with kajal, fine nose, wide mouth.
    1: person(WOMAN, tone=0x9d6543, cheek=.7, malar=1.4, jaw=-1.1, gonial=-.7, chin_len=.3, chin_out=.7, chin_w=-1.4, bridge=.8, bridge_w=-.5, tip=-.3, tip_y=.8, nostril=-.6,
        lip_up=.9, lip_low=.9, mouth=.5, smile=.7, eye_open=1.3, tilt=1.6, brow=1.0, brow_y=.1, kajal=1., age=.05),
    # Babu. Heavy, soft and well fed, with a full trimmed beard.
    2: person(LARGE, tone=0x8f5a3b, cheek=3.4, malar=.4, jaw=2.6, gonial=1.8, chin_len=.8, chin_out=.4, chin_w=1.6, bridge=-.5, bridge_w=.9, tip=1.3, nostril=1.9, lip_up=.9, lip_low=1.5,
        mouth=.7, smile=.8, hood=.5, bag=.6, ridge=.6, brow=1.12, beard=.80, age=.30),
    # Moti. The young mechanic's help: round face, wide grin, no beard yet.
    3: person(MAN, tone=0x935b39, cheek=2.7, malar=.9, jaw=-1.5, gonial=-1.1, chin_len=-2.6, chin_w=.8, bridge=-1.3, bridge_w=.5, tip=1.1, tip_y=1., nostril=1.1, lip_up=.7, lip_low=1.3,
        mouth=-.6, smile=1.9, eye_open=1.4, brow=.92, beard=.05, age=.04),
    # The teacher in her forties whose older self is Rowshan.
    4: person(WOMAN, tone=0x915b3b, cheek=2.5, malar=.4, jaw=1.7, gonial=.6, chin_len=-1.1, chin_w=.7, bridge=-1.2, bridge_w=.5, tip=.7, nostril=1.3, lip_up=.2, lip_low=.8, mouth=1.2, smile=1.1,
        eye_open=.4, tilt=-.3, hood=.4, bag=.3, brow=.88, age=.40),
    # Kuddus. A CNG driver in his forties: heavy brow, broad nose, thick moustache.
    5: person(LARGE, tone=0x7f4d33, cheek=1.7, malar=1.5, jaw=2.1, gonial=1.7, chin_len=.3, chin_out=.8, chin_w=1., ridge=1.5, bridge=1.2, bridge_w=.8, tip=.9, nostril=1.7, lip_low=.6, mouth=.4, smile=.6,
        hood=.7, bag=.9, brow=1.22, brow_y=-.5, beard=.52, grey=.12, age=.52),
    # Gias. A slight, tidy bookseller.
    6: person(MAN, tone=0x8b5737, cheek=-1.1, malar=.7, jaw=-1.6, gonial=-1.1, chin_len=1.1, chin_w=-1.1, bridge=.9, bridge_w=-.3, tip=-.2, nostril=-.7, lip_up=.4, mouth=-1.1, smile=.9, eye_open=.5, tilt=-.4,
        brow=.95, beard=.20, age=.22),
    # The pharmacist: full cheeks, small chin, generous mouth.
    7: person(WOMAN, tone=0x996242, cheek=3., malar=.9, jaw=1.0, gonial=-.3, chin_len=-3., chin_w=-.6, bridge=-1.5, bridge_w=.3, tip=.4, tip_y=1.1, nostril=.5, lip_up=1.4, lip_low=1.2, mouth=1.4, smile=1.1,
        eye_open=1.0, tilt=.9, brow=.95, kajal=.5, age=.12),
    # Oishi. A student debater: round cheeks, small firm chin, wide-awake eyes.
    8: person(WOMAN, tone=0x985f3f, cheek=2.3, malar=.7, jaw=-2.2, gonial=-1.9, chin_len=-2.6, chin_out=.6, chin_w=-2.,
        bridge=-1.1, bridge_w=-.4, tip=-.3, tip_y=1.2, nostril=.2, lip_up=1.1, lip_low=1.1, mouth=-.9, smile=1.0,
        eye_open=1.8, tilt=.8, brow=.92, brow_y=.35, kajal=.8, age=.04, temple=.4),
    # The mechanic: the heaviest jaw in the street.
    9: person(LARGE, tone=0x865233, cheek=.4, malar=1.1, jaw=3.1, gonial=2.4, chin_len=2.1, chin_out=1.4, chin_w=1.8, ridge=1.9, bridge=1.6, bridge_w=.6, tip=.6, nostril=1.7, lip_low=.4, mouth=.9, smile=.3,
        hood=.6, bag=.8, brow=1.18, brow_y=-.6, beard=.60, grey=.2, age=.55),
    # The barber: high cheekbones and heavy lids.
    10: person(MAN, tone=0x8e5938, cheek=.3, malar=2.0, jaw=-1.3, gonial=.2, chin_len=-1.4, chin_out=.4, chin_w=-.4, bridge=-.8, bridge_w=.4, tip=.4, nostril=.8, lip_up=.9, lip_low=1.0, mouth=-.8, smile=.7,
        eye_open=-.1, tilt=1.2, hood=.7, brow=1.05, beard=.30, age=.18),
    # Shefali. A tailor near forty: strong cheekbones and a level gaze.
    11: person(WOMAN, tone=0x955d3e, cheek=.1, malar=1.7, jaw=1.4, gonial=1.1, chin_len=1.5, chin_out=.7, chin_w=.3, bridge=.4, bridge_w=.4, tip=.5, nostril=1.4, lip_up=.5, lip_low=1.3, mouth=1.1, smile=.6,
        eye_open=.3, tilt=.4, hood=.3, bag=.2, brow=1.0, kajal=.3, age=.34),
    # Jalil. Near seventy: hollow cheeks, deep folds, white beard and prayer cap.
    12: person(MAN, tone=0x835337, cheek=-2.9, malar=2.0, jaw=.6, gonial=1.1, chin_len=1.0, ridge=1.1, bridge=1.7, bridge_w=.3, tip=1.1, tip_y=-.8, nostril=.7, lip_up=-.5, lip_low=-.1, mouth=.2, smile=1.0,
        eye_open=-.5, tilt=-.9, hood=1.2, bag=1.2, brow=1.1, beard=.55, grey=1., temple=-1.9, age=1.),
    # The bookstall owner: long face, narrow high nose, going grey.
    13: person(MAN, tone=0x9b6341, cheek=-1.0, malar=.8, jaw=-1.4, gonial=-.5, chin_len=2.4, chin_out=.4, chin_w=-.6, bridge=2.1, bridge_w=-.5, tip=.3, tip_y=-.8, nostril=-.6, mouth=-1.0, smile=.7,
        eye_open=-.1, tilt=-.6, hood=.8, bag=.9, brow=1.0, beard=.26, grey=.5, temple=-.8, age=.74),
    # Sumi, who bakes. Shares a counter number with Gias, not a face.
    14: person(WOMAN, tone=0x945d3d, cheek=1.5, malar=1.1, jaw=-.5, gonial=-.6, chin_len=.4, chin_w=-.4, bridge=.3, tip=.2, nostril=.3, lip_up=.6, lip_low=1.0, mouth=.5, smile=1.7, eye_open=.8, tilt=.2, brow=.95, age=.17),
    # Rowshan, retired. The same bones as 4 with thirty more years on them.
    15: person(WOMAN, tone=0x925e43, cheek=.5, malar=.9, jaw=1.6, gonial=.9, chin_len=-.4, chin_w=.7, bridge=-.8, bridge_w=.5, tip=1.0, tip_y=-.9, nostril=1.5, lip_up=-.3, lip_low=.2, mouth=1.1, smile=1.3,
        eye_open=-.2, tilt=-.9, hood=1.1, bag=1.0, brow=.80, grey=.6, temple=-1.1, age=.92),
}
