// The order and spelling follow the titles printed on the 2026 poster set.
// Each office gets its own record, including members who serve in two groups.
import {chapters} from './chapters.js'
const roles=[
 ['chair','Chair'],['vice-chair','Vice Chair'],['secretary','Secretary'],
 ['treasurer','Treasurer'],['webmaster','Webmaster'],
 ['media-manager','Media Manager'],['social-media-manager','Design Manager']
]
const records={
 SB:['Karim Thabet','Dhia Zrelli','Sarah Farjallah','Rima Jaballah','Radhi Tlili','Elaa Ben Yahia','Zaineb Rahal'],
 RAS:['Bahaeddine Sboui','Salsabil Said','Salsabil Mediouni','Amine Gharsalli','Zeineb Sioud'],
 CS:['Dhia Zrelli','Haifa Hraiech','Chaima Daami','Nihed Boubaker','Malek Aguir'],
 CIS:['Sarah Farjallah','Wael Messaoudi','Aziz Jenzri','Wadiaa Romdhane','Raed Belkacem'],
 IAS:['Mohamed Saidi','Salem Gam','Nour Amri','Siwar Labben','Syrine Hleili'],
 WIE:['Zaineb Rahal','Imen Gara','Sana Mabrouk','Hanin Haj Mabrouk','Mayara Ben Kahla']
}
export const units=Object.keys(records)
export const accents={SB:'#82b4fc',RAS:'#f483bc',CS:'#ffba58',CIS:'#64d4ff',IAS:'#63dfb3',WIE:'#d9a0ff'}
export const groups={},officers={}
export const unitName=unit=>unit==='SB'?'Student Branch':chapters[unit].name
function make(group,slug,name,role){
 const key='officer:'+slug,src='photos/officers/'+slug+'.jpg'
 const person={key,group,role,name,src,heading:name+' · '+group+' '+role}
 officers[key]=person
 return person
}
for(const group of units){
 groups[group]=records[group].map((name,i)=>make(group,group.toLowerCase()+'-'+roles[i][0],name,roles[i][1]))
}
groups.SB.splice(1,0,make('SB','counselor','Rached Alaya','Counselor'))
