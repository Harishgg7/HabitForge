import {memo} from "react";

// Deterministic trees keep the server and hydrated landscape identical.
function grove(x:number,y:number,n:number,scale:number,color:string){
  let seed=39
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  return Array.from({length:n},(_,i)=>{
    const size=(.45+random()*.65)*scale
    return <path key={i} transform={`translate(${x+i*scale*10} ${y+Math.sin(i*.35)*4}) scale(${size})`} fill={color} d="M-1 0v-9h-10l6-11h-4l6-13h-3L0-52 6-33H3l6 13H5l6 11H1v9Z"/>
  })
}

export const DayLandscape=memo(function DayLandscape(){
  return <div className="scenery">
    <div className="brand"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#184737" d="M2 4h7v24H2zM11 16 23 4h8L19 16l12 12h-8z"/><circle cx="15" cy="6" r="3" fill="#cd6037"/></svg>Kairo</div>
    <svg className="art" aria-hidden="true" viewBox="0 0 480 240" preserveAspectRatio="none">
    
    <path className="birds" d="M174 69q7-2 11 4 2-7 11-7m15-16q6-2 9 3 3-5 9-5m-86 42q6-2 10 4 3-6 9-6" fill="none" stroke="#355645" strokeWidth="1.7"/>
    <path fill="#c1d0bb" d="M58 204 159 139 195 128 250 90 272 99 298 84 355 115 426 69 480 83V240H58Z"/>
    <path fill="#f6f2df" d="m221 110 29-20 22 9 26-15 20 11-19-4-12 9-5-2-15 12-18-13-7 9-3-4Z"/>
    <path fill="#95b09b" d="M40 211Q145 122 210 130T370 108L480 63V240H40Z"/>
    {grove(308,144,35,.57,'#648c79')}
    <path fill="#648c79" d="M49 221Q142 145 219 150T480 115V240H49Z"/>
    <path fill="#bcd2c6" d="M47 229Q153 155 240 157H480V240H47Z"/>
    <path stroke="#f8f1ce" strokeWidth="2" d="M313 161h33m-39 5h22m6 0h15m-37 6h25m-46 7h34m-50 9h23m-80-9h34"/>
    {grove(361,171,18,.8,'#355f51')}
    <path fill="#355f51" d="M280 193Q362 149 480 157V240H280Z"/>
    <path fill="#fff0cd" d="M311 169 324 155 337 169V188H311Z"/>
    <path fill="#c4653b" d="M307 171 324 152H354L369 171H334L324 158 312 171Z"/>
    <path fill="#83523b" d="M336 171H365V188H336ZM319 175h7v13h-7ZM347 146h5v13h-5Z"/>
    <path stroke="#ffd383" strokeWidth="6" d="M344 175v6m12-6v6"/>
    <path fill="#2d5647" d="M0 240Q67 193 147 198T304 187Q380 174 480 181V240Z"/>
    {grove(115,214,11,.65,'#2d5647')}
    <path fill="#a6b398" d="M322 186Q280 196 330 202T292 224L228 240H179Q202 220 282 213T308 201Q281 195 322 186"/>
    {grove(403,230,7,1.65,'#173e34')}
    <path fill="#173e34" d="M296 240Q404 199 480 210V240Z"/>
  <path fill="#113632" d="M0 177Q85 211 156 218T331 226Q420 205 480 211V242H0Z"/></svg>
  </div>
})
