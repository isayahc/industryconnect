import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Footprints } from 'lucide-react';

export default function WalkToolbar({walking, driver, canWalk}) {
  return <><button type="button" aria-pressed={walking} disabled={!canWalk} onClick={()=>driver.current?.toggle()} className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-70"><Footprints size={15}/>{walking?'Exit POV':canWalk === false?'No room to walk':'Walk inside'}</button>
    {walking && <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
      <p className="rounded-md bg-background/90 px-3 py-2 text-xs text-foreground">WASD to walk · Arrow keys or drag to look</p>
      <div className="pointer-events-auto grid grid-cols-3 gap-1">{[['KeyW',ArrowUp,'forward','col-start-2'],['KeyA',ArrowLeft,'left','col-start-1'],['KeyS',ArrowDown,'backward',''],['KeyD',ArrowRight,'right','']].map(([key,Icon,label,pos])=><button key={key} type="button" aria-label={`Walk ${label}`} className={`${pos} grid size-10 touch-none select-none place-items-center rounded-md border bg-background/90 text-foreground active:text-primary`} onPointerDown={e=>{e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId);driver.current?.press(key,true);}} onLostPointerCapture={()=>driver.current?.press(key,false)}><Icon size={17}/></button>)}</div>
    </div>}</>;
}