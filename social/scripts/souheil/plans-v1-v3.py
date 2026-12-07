"""Ink beat plans for videos 1 and 3 (2026-11-10). Re-runnable: writes creative fields only."""
import json
def upd(slug, **kw):
    p=f'public/souheil/{slug}/edit.json'; e=json.load(open(p)); e.update(kw); json.dump(e,open(p,'w'),indent=1)

upd('souheil-1',
  title='The shareholder dilemma',
  removeWords=[35,36,65,96,97,98,99,100,102,103,104,105,158,159,160,161,162,207,208],
  textFix={'34':'Kaeser','43':'Kaeser'},
  focus={'x':0.72,'y':0.45},
  hook={'text':'The *shareholder*|dilemma','fromWord':0,'toWord':16},
  beats=[],
  beatsByTheme={'ink':[
    {'kind':'kicker','fromWord':29,'toWord':40,'text':'2013 · CFO → *CEO*'},
    {'kind':'cutaway','fromWord':41,'toWord':71,'art':'v1-restructure','clip':'v1-restructure','clipSeconds':8},
    {'kind':'list','fromWord':75,'toWord':84,'items':[{'at':81,'text':'Profitability'},{'at':84,'text':'Cost reduction'}]},
    {'kind':'split','fromWord':86,'toWord':114,'art':'v1-desks','clip':'v1-desks','clipSeconds':8},
    {'kind':'chart','fromWord':116,'toWord':135,'rises':[119,126,129,135]},
    {'kind':'statement','fromWord':136,'toWord':139,'text':"Here's the *dilemma*"},
    {'kind':'cutaway','fromWord':140,'toWord':157,'art':'v1-lab-start','clip':'v1-lab','clipSeconds':8},
    {'kind':'cutaway','fromWord':163,'toWord':193,'art':'v1-scale-start','clip':'v1-scale','clipSeconds':8,'book':186},
    {'kind':'kicker','fromWord':209,'toWord':215,'text':'*The system* rewards|short-term gains'},
    {'kind':'sticker','fromWord':216,'toWord':229,'art':'v1-stamp','clip':'v1-stamp','clipSeconds':8,'side':'right','size':0.27},
  ]})

upd('souheil-3',
  title='Great idea, but not now',
  removeWords=[116,117,118,119,129,130,131,192,193,200,201,218,224],
  focus={'x':0.4,'y':0.42},
  hook={'text':'Why do innovators|*struggle*?','fromWord':0,'toWord':14},
  beats=[],
  beatsByTheme={'ink':[
    {'kind':'list','fromWord':35,'toWord':46,'items':[{'at':41,'text':'More money'},{'at':43,'text':'More resources'},{'at':46,'text':'Market knowledge'}]},
    {'kind':'cutaway','fromWord':57,'toWord':69,'art':'v3-dna','clip':'v3-dna','clipSeconds':6},
    {'kind':'orgchart','fromWord':70,'toWord':95,'levels':[{'at':79,'count':1},{'at':81,'count':2},{'at':88,'count':4},{'at':90,'count':6}]},
    {'kind':'list','fromWord':99,'toWord':114,'items':[{'at':101,'text':'Quality'},{'at':105,'text':'Less risk'},{'at':111,'text':'Predictable'}]},
    {'kind':'cutaway','fromWord':120,'toWord':142,'art':'v3-experiment','clip':'v3-experiment','clipSeconds':8},
    # the idea drops floor by floor (measured floor lines 0.35 / 0.62 / 0.89) and greys out
    {'kind':'cutaway','fromWord':143,'toWord':164,'art':'v3-pipeline',
     'mover':{'art':'v3-bulb','steps':[152,156,164],'from':{'x':0.5,'y':0.08,'s':0.12},'to':{'x':0.5,'y':0.89,'s':0.12},'dimTo':0.15}},
    {'kind':'statement','fromWord':165,'toWord':170,'text':"That's where it *dies*",'bulb':'off'},
    {'kind':'sticker','fromWord':171,'toWord':188,'art':'v3-brainstorm','clip':'v3-brainstorm','clipSeconds':8,'side':'right','size':0.27},
    {'kind':'cutaway','fromWord':189,'toWord':228,'art':'v3-drawer-start','clip':'v3-drawer','clipSeconds':8,'book':219},
    {'kind':'kicker','fromWord':206,'toWord':214,'text':'Great idea…|but *not now*','y':0.1},
  ]})
