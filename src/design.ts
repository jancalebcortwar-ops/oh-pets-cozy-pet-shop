import type {Game} from "./game"
export const groups=["Plants","Lights","Toys & trinkets","Seating","Signs & pictures","Pet corner","Seasonal"]
export const accents=[
"Flower pot|Cactus|Lucky bamboo|Hanging fern|Monstera|Tea tree",
"Paper lantern|Reading lamp|Fairy lights",
"Yarn ball|Ribbon toy",
"Garden bench|Vanilla chair",
"Clock stand|Portrait|Welcome paws",
"Puppy bed|Cat tree|Scratch post|Pet bowls",
"Christmas tree|Christmas lights|Christmas wreath|Gift boxes|Snowman|Halloween pumpkin|Spooky ghost|Valentine heart|New Year star"
].flatMap((row,group)=>row.split("|").map((name,i)=>({name,group,price:(65+i*20+group*10)*100,kind:"Decor",cap:0,level:i>3?2:1})))
export const sections=["Wallpaper","Lower wall","Floor","Shopfront"]
export const options=[
"Classic|Cream|Peach|Sage|Lavender|Sky blue|Rose|Mint stripes|Polka dots",
"Classic|Match wall|Cream panels|Wood paneling|White tiles|Brick|Green tiles|Pink tiles",
"Parquet|Mint tiles|Terracotta|Mosaic|Black & white|Gold checker|Herringbone|Large tiles|Mini checker|Stone",
"Original|Strawberry café|Moonlit garden|Honey parade"
].map((s,k)=>s.split("|").map((name,i)=>({name,level:i>6?3:1,price:!i?0:k===3?50000:i*2500+5000})))
export function designs(){return {owned:[] as number[],active:[0,0,0,0],previous:[0,0,0,0]}}
export function applyDesign(g:Game,id:number,l:number){
const k=Math.floor(id/10),i=id%10,a=options[k]?.[i]
if(!a||a.level>l)return false
if(!g.design.owned.includes(id)&&a.price){
if(g.cash<a.price)return false
g.cash-=a.price;g.log.furniture+=a.price;g.design.owned.push(id)
}
if(g.design.active[k]!==i){g.design.previous[k]=g.design.active[k];g.design.active[k]=i}
return true
}
export const appealLimit=30
export function appeal(g:Game){
let n=g.design.active[3]?5:0
const seen=new Map<number,number>()
for(const {type} of g.fixtures){
const group=accents[type-29]?.group
const bonus=type===29?2:group===5||[26,27,28].includes(type)?5:group===6?3:group===1?2:group!==undefined||type===16||type===17?1:0
if(!bonus)continue
const count=seen.get(type)??0
n+=bonus/2**count;seen.set(type,count+1)
}
return Math.min(appealLimit,Math.round(n*10)/10)
}
