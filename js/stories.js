import {campusPhotos} from './campus-map.js'
import {letterTitle} from './letter-text.js'
import {officers} from './roster.js'
import {heading} from './circuit-art.js'
import {chapters,media} from './chapters.js'
export {chapters,media}
export const parcelName='يدك الروبوتيقية'
export const machines={rover:'Akfix',electronics:'RS3',badis:'Kalb Badis'}
const gallery=(title,...photos)=>({title,photos,action:'gallery'})
const s=(title,category,desc,photos=[],action='')=>({title,category,desc,photos,action})
export const stories={
 letter:s(letterTitle,'IEEE EPI Student Branch','',[],'letter'),
 officers:s('Officers 2026','IEEE EPI Student Branch','',Object.keys(officers),'officers'),
 blackboard:s('Blackboard','Our branch','',[],'blackboard'),
 banner:gallery('Branch banner','branch-banner'),
 'cistac-prizes':gallery('CISTAC awards at EPI','cistac-prizes','cistac1','cistac2','cistac-team'),
 ambassador:s('Second Best Ambassador','CISTAC 1.0','CISTAC 1.0 recognized Jenzri Med Aziz for his leadership, dedication and work as an ambassador at the first congress.',['ambassador']),
 'ias-prototype':s('IAS Challenge','TSYP · 5th place','Our prototype passed every phase of the IAS TSYP Challenge and earned us 5th place.\n\nfekret elaa',['ias-prototype'],'prototype'),
 'aotn-aquarium':s('Our aquarium','AOTN Challenge','We built this aquarium for the AOTN Challenge. We didn’t win, but this prototype is still our pride and joy.',['aotn-aquarium'],'prototype'),
 tambour:s('Tambour','Snare drum','',['tambour'],'drum'),
 carton:s(parcelName,'Robotics lab','',[],'carton'),
 'outstanding':s('Outstanding Student Branch','IEEE Tunisia Section  ·  2026','IEEE EPI Sousse Student Branch received the Outstanding Student Branch Award in the Medium category on 16 December 2026 in Hammamet, Tunisia. The award recognizes service to IEEE members.',['outstanding','winners','ceremony']),
 'best-technical-event':s('Best Initiative of the Year','TSYP  ·  Second place','IEEE EPI SB earned second place in the Best Technical Event category.',['best-technical-event']),
 nexus:s('NEXUS Technical Challenge','TSYP 14  ·  4th place','EPI SB earned fourth place and an honorable mention in the NEXUS challenge. Teams explored next-generation emergency exchange for universal sustainability.',['nexus']),
 cis:s('Ground Truth Under Attack','TSYP 14  ·  First place','Team “3 Hours” placed first in the scientific report evaluation for Phase 2 of the GRSS, SPS and CIS challenge. Their work focused on verifying multispectral Sentinel-2 imagery.',['cis','challenge']),
 cistac1:s('CISTAC winners','Non-technical challenge','IEEE CIS EPI won the non-technical challenge at the first CISTAC congress. Held on 7–8 November 2026, the congress brought together students and researchers working in AI and neuroscience.',['cistac1','cistac-prizes','cistac-team']),
 cistac2:s('CISTAC technical challenge','Second place  ·  $300','Team MA7MOU7AT earned second place and a $300 prize in the technical challenge at CISTAC 1.0.',['cistac2','cistac-prizes','cistac-team']),
 'sumo-prize':s('First place in Sumo','Squid Bots  ·  Sousse','EPI won the Sumo event at Squid Bots, hosted by ISET Sousse. The team also took second and third place in All-Terrain and second place in Rocket League.',['prize','sumo','team-000']),
 'ieee-day':gallery('IEEE Day 2026','ieee-day'),
 wall:gallery('Together in Hammamet','wall','17','14','21'),
 'cistac-team':gallery('The CISTAC team','cistac-team','cistac-prizes','45','cistac1','cistac2'),
 winners:gallery('After the ceremony','winners','outstanding','ceremony'),
 challenge:gallery('Team 3 Hours','challenge','cis'),
 wie:gallery('On stage at WIE ACT','wie'),
 team:gallery('Squid Bots team','team-000','prize','sumo'),
 stadium:gallery('RoboStation','team-005','13','03'),
 rover:s(machines.rover,'All-terrain rover','',['team-004','event-585019-01','team-000'],'drive'),
 electronics:s(machines.electronics,'All-terrain rover','',['team-004','event-585019-01','team-000'],'drive'),
 badis:s(machines.badis,'Robot dog','',['kalb-badis'],'walkDog'),
 laptop:s('Chapter laptop','IEEE EPI Student Branch','',[],'laptop'),
 hoodie:gallery('The Art of Innovation','hoodie','10','19'),
 panda:gallery('Branch panda','17','04'),
 campus:gallery('EPI Stadium, EPI Digital School and EPI School',...campusPhotos),
 circuits:s(heading,'Robotics lab','',[],'circuits'),
 bench:gallery('Electronics bench','team-004','03'),
 board:s('Rover design','IEEE RAS EPI','',['team-004','13'],'drive'),
 pennant:gallery('IEEE EPI table flag','table-flag'),
 flag:s('IEEE EPI Student Branch','Sousse, Tunisia','',['21','wall','17'],'books'),
 tunisia:gallery('Our home in Sousse','29','20','24')
}
for(const [id,a] of Object.entries(chapters)) stories[id]=s(a.name,id+'   /   '+(id==='WIE'?'Affinity group':'Student branch chapter'),a.desc,a.photos,'chapter')
export const names={'ias-prototype':'IAS prototype','aotn-aquarium':'AOTN aquarium',wael:'Costume Wael',letter:'Read the letter',ambassador:'CISTAC · Second Best Ambassador',carton:'Robotics carton',tambour:'Tambour',door:'Open the door',album:'Open the album',books:'Chapter books',seat:'Take a seat',lamp:'Desk lamp',...machines,wall:'Branch reunion',hoodie:'Branch hoodie',panda:'Branch panda',outstanding:'Outstanding Student Branch',cis:'First place · 3 Hours',cistac1:'CISTAC · Winner',cistac2:'CISTAC · Second place',nexus:'NEXUS · Honorable mention','sumo-prize':'Sumo · First place',pennant:'Table flag',flag:'Branch flag',tunisia:'Our home in Tunisia',board:'Rover design',circuits:'Circuit boards',campus:'Campus view',laptop:'Chapter laptop',bench:'Electronics bench'};
names['best-technical-event']='Best Technical Event · 2nd place'
for(let id in chapters)names[id]=id+' · '+(id==='WIE'?'Affinity group':'Chapter');
export const title=id=>officers[id]?.heading||names[id]||stories[id]?.title||media[id]?.title||(id?.startsWith('memory')?'Album snapshot':'Explore');
export const awards=['outstanding','best-technical-event','cistac1','cistac2','cis','nexus','sumo-prize','ambassador']
export const collection=[['Awards',awards],['People & memories',['letter','officers','album','wall','ieee-day','hoodie','panda','tambour','winners','cistac-team','cistac-prizes','challenge','wie','team','stadium']],['Chapter events',['laptop',...Object.keys(chapters)]],['Challenge prototypes',['ias-prototype','aotn-aquarium']],['Robotics lab',['badis','rover','electronics','board','circuits','bench','carton']],['Our branch',['flag','pennant','tunisia','campus','banner','wael','blackboard']]];
export const src=(key,thumb=false)=>officers[key]?officers[key].src:key==='ambassador'?'photos/ambassador.jpg':key==='hoodie'?'art/hoodie.webp':key==='prize'?'art/sumo.webp':key.startsWith('team-')?'photos/'+key+'.jpg':key.startsWith('event-')?'photos/chapters/'+(thumb?'thumb/':'')+key.slice(6)+'.webp':'photos/'+(thumb?'thumb/':/^\d+$/.test(key)?'album/':'')+key+'.webp';
