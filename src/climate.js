import {smooth,tunnelShade} from './route.js'
import {track} from './tracks/index.js'

// Distance fixes each rain band to the landscape. The player can double
// back through a front, or jump to a sector without waiting for a fade.
export const weatherNames=['Changing','After rain','Rain','Dry']
const front=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x))
const bands=(list,d,start=0)=>{for(const [a,b,c,e,amount] of list)start+=amount*front(d,a,b,c,e);return start}

export function climate(out,mode,d){
  let rain=0,cover=0,damp=1
  if(mode===0){
    // Cool air gathers beneath the canopy and again on the upper climb.
    // Mist arrives before the first drops. Pavement takes longer to dry.
    rain=bands(track.climate.rain,d)
    cover=bands(track.climate.cover,d)
    for(const [a,b,c,e,amount] of track.climate.damp)damp-=amount*front(d,a,b,c,e)
  }else if(mode===2){
    rain=1
    cover=.974
  }else if(mode===3){
    damp=0
  }
  out.wetness=damp
  out.rain=rain*(1-tunnelShade(d))
  out.cover=cover
  return out
}
