"""Ink beat plans for videos 4–6 (2026-11-18, IMG_5405/5416/5428). Re-runnable: writes creative fields only."""
import json
def upd(slug, **kw):
    p=f'public/souheil/{slug}/edit.json'; e=json.load(open(p)); e.update(kw); json.dump(e,open(p,'w'),indent=1)

# IMG_5405 — orange gingham, framed certificates
upd('souheil-4',
  title='The leadership trap',
  removeWords=[],
  focus={'x':0.52,'y':0.44},
  hook={'text':'The *leadership*|trap','fromWord':0,'toWord':14},
  beats=[],
  beatsByTheme={'ink':[
    {'kind':'sticker','fromWord':15,'toWord':27,'art':'v4-promote','clip':'v4-promote','clipSeconds':6,'side':'right','size':0.27},
    {'kind':'list','fromWord':28,'toWord':45,'items':[{'at':31,'text':'Products'},{'at':35,'text':'Market'},{'at':40,'text':'Customers'},{'at':45,'text':'Processes'}]},
    # asked to challenge the model that made them: sawing off the branch she sits on
    {'kind':'split','fromWord':46,'toWord':60,'art':'v4-branch','clip':'v4-branch','clipSeconds':8},
    {'kind':'kicker','fromWord':61,'toWord':65,'text':'That is the *trap*','punch':True},  # 0.9 s — too short for a full-screen statement
    {'kind':'kicker','fromWord':66,'toWord':79,'text':'Kodak ·|*digital* camera'},
    {'kind':'cutaway','fromWord':80,'toWord':93,'art':'v4-scale','clip':'v4-scale','clipSeconds':8},
    {'kind':'kicker','fromWord':94,'toWord':106,'text':'Nokia ·|the phone *leader*'},
    {'kind':'cutaway','fromWord':107,'toWord':123,'art':'v4-telescope','clip':'v4-telescope','clipSeconds':8,'plateScale':1.3},
    # the non-causes get scribbled out on "but rather"
    {'kind':'kicker','fromWord':124,'toWord':139,'text':'Intelligence?|Technology? *Resources?*','strikeAt':138},
    {'kind':'cutaway','fromWord':140,'toWord':154,'art':'v4-tied','clip':'v4-tied','clipSeconds':8},
  ]})

# IMG_5416 — blue/green plaid, open office
upd('souheil-5',
  title='The company that never waits',
  removeWords=[],
  focus={'x':0.43,'y':0.45},
  hook={'text':'The future|*doesn’t wait*','fromWord':0,'toWord':9},
  beats=[],
  beatsByTheme={'ink':[
    # each approval step inks another bar onto a plan that keeps getting longer
    {'kind':'gantt','fromWord':10,'toWord':31,'bars':[{'at':16,'from':0,'len':0.22},{'at':20,'from':0.18,'len':0.22},{'at':24,'from':0.36,'len':0.22},{'at':28,'from':0.54,'len':0.24},{'at':31,'from':0.74,'len':0.24}]},
    {'kind':'cutaway','fromWord':32,'toWord':40,'art':'v5-race','clip':'v5-race','clipSeconds':6},
    {'kind':'kicker','fromWord':46,'toWord':51,'text':'Size?|*Resources?*','strikeAt':50},
    {'kind':'statement','fromWord':52,'toWord':60,'text':'Seeing *→* acting'},
    {'kind':'split','fromWord':61,'toWord':75,'art':'v5-daily','clip':'v5-daily','clipSeconds':8},
    {'kind':'cutaway','fromWord':76,'toWord':95,'art':'v5-loop','clip':'v5-loop','clipSeconds':8,'plateScale':1.15},  # was a list; face time was 71 %
    {'kind':'statement','fromWord':96,'toWord':106,'text':'The company that *never waits*','bulb':True},
  ]})

# IMG_5428 — white shirt at his desk, blinds
upd('souheil-6',
  title='Can large companies innovate again?',
  # "of the organizations," — he corrects himself; keeps "the weight of the organization itself"
  removeWords=[136,137,138],
  # wav2vec misplaced these; read off voice energy (see cut.mjs timeFix)
  textFix={'128':'they'},  # "or They" — capital survived the cut
  timeFix={'127':[56.54,57.0],'135':[59.62,59.80],'136':[59.89,59.97]},
  focus={'x':0.47,'y':0.50},
  hook={'text':'Can they innovate|*again*?','fromWord':0,'toWord':4},
  beats=[],
  beatsByTheme={'ink':[
    {'kind':'cutaway','fromWord':8,'toWord':23,'art':'v6-liner','clip':'v6-liner','clipSeconds':8},
    {'kind':'kicker','fromWord':24,'toWord':29,'text':'Absolutely *not*','punch':True},
    {'kind':'cutaway','fromWord':30,'toWord':39,'art':'v6-relight','clip':'v6-relight','clipSeconds':6,'book':36},
    {'kind':'statement','fromWord':40,'toWord':45,'text':'Innovation has to become *intentional*'},
    {'kind':'sticker','fromWord':46,'toWord':54,'art':'v6-megaphone','clip':'v6-megaphone','clipSeconds':6,'side':'right','size':0.27},
    {'kind':'split','fromWord':55,'toWord':65,'art':'v6-greenhouse','clip':'v6-greenhouse','clipSeconds':6},
    {'kind':'list','fromWord':66,'toWord':97,'items':[{'at':74,'text':'Team autonomy'},{'at':85,'text':'A separate process'},{'at':97,'text':'Funds to experiment'}]},
    {'kind':'statement','fromWord':99,'toWord':108,'text':'Allow experiments to *fail*'},
    {'kind':'split','fromWord':117,'toWord':126,'art':'v6-vault','clip':'v6-vault','clipSeconds':6},
    # the binders come down in three lurches on "crushed" / "weight" / "organization"
    {'kind':'cutaway','fromWord':127,'toWord':142,'art':'v6-crush',
     'mover':{'art':'v6-binders','steps':[132,135,141],'from':{'x':0.495,'y':0.0,'s':0.34},'to':{'x':0.495,'y':0.93,'s':0.34}}  # bulb measured at x 0.495, base y 0.92
    },
  ]})
