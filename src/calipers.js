import * as T from 'three'

// Separate the four fixed brake assemblies from the body packet.
// Regera receives procedural assemblies because its imported GLB
// does not contain separately packed caliper geometry.
export function prepareCalipers(data){
  if(data.lite||data.calipers)return data

  const {body,offset,radius,frontRadius,rear,front}=data
  const {position,normal,finish}=body.attributes
  const p=position.array,f=finish.array,idx=body.index.array

  const cuts=[position.count]
  let first=position.count,part=3

  while(first){
    const i=first-1,m=f[i*2]
    if(m!==11&&m!==15&&m!==16&&m!==17)break

    const x=p[3*i],z=p[3*i+2]
    const y=p[3*i+1]-(z<0?frontRadius:radius)
    const dz=z-(z<0?front:rear)

    if(Math.abs(Math.abs(x)-offset)>.116||y*y+dz*dz>.0635)break

    const wheel=(z<0?2:0)+(x>0?1:0)
    if(wheel!==part){
      if(wheel!==part-1)return data
      cuts.unshift(first)
      part=wheel
    }
    first--
  }

  // Regera: generate four independent fixed brake assemblies.
  if(data.id===3){
    const positions=[],normals=[],finishes=[],indices=[]
    const wheelCuts=[0]

    const hubs=[
      [-offset,radius,rear],
      [ offset,radius,rear],
      [-offset,frontRadius,front],
      [ offset,frontRadius,front]
    ]

    function box(cx,cy,cz,sx,sy,sz){
      const start=positions.length/3

      const corners=[
        [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
        [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]
      ]

      const faces=[
        [0,1,2,0,2,3],
        [4,6,5,4,7,6],
        [0,4,5,0,5,1],
        [1,5,6,1,6,2],
        [2,6,7,2,7,3],
        [3,7,4,3,4,0]
      ]

      for(const [x,y,z] of corners){
        positions.push(
          cx+x*sx/2,
          cy+y*sy/2,
          cz+z*sz/2
        )

        const n=new T.Vector3(
          x/sx,y/sy,z/sz
        ).normalize()

        normals.push(
          Math.round(n.x*32767),
          Math.round(n.y*32767),
          Math.round(n.z*32767)
        )

        // Red anodised brake finish.
        finishes.push(16,0)
      }

      for(const face of faces){
        for(const v of face)indices.push(start+v)
      }
    }

    for(let i=0;i<4;i++){
      const [x,y,z]=hubs[i]
      const r=i<2?radius:frontRadius
      const side=Math.sign(x)
      const outer=x+side*.052

      // Upper and lower brake pads.
      box(outer,y+r*.43,z,.044,r*.40,.105)
      box(outer,y-r*.43,z,.044,r*.40,.105)

      // Connecting bridge.
      box(outer,y,z+side*.055,.044,.105,.13)

      wheelCuts.push(positions.length)
    }

    return {
      ...data,
      calipers:{
        cuts:wheelCuts,
        position:Float32Array.from(positions),
        normal:Int16Array.from(normals),
        finish:Uint8Array.from(finishes),
        index:Uint16Array.from(indices)
      }
    }
  }

  // Original cars: extract their packed calipers.
  if(part!==0||first===0)return data

  cuts.unshift(first)

  let split=idx.length
  while(split&&idx[split-1]>=first)split--
  if(split===0||split%3)return data

  const shell=new T.BufferGeometry()

  for(const [name,a] of Object.entries(body.attributes)){
    const view=a.array.subarray(0,first*a.itemSize)
    shell.setAttribute(
      name,
      new T.BufferAttribute(view,a.itemSize,a.normalized)
    )
  }

  shell.setIndex(new T.BufferAttribute(idx.subarray(0,split),1))
  shell.boundingSphere=body.boundingSphere.clone()

  const calipers={
    cuts:cuts.map(i=>3*(i-first)),
    index:Uint16Array.from(idx.subarray(split),i=>i-first),
    finish:f.subarray(first*2),
    position:p.subarray(first*3),
    normal:normal.array.subarray(first*3)
  }

  return {...data,body:shell,calipers}
}

// One dynamic draw shared by all four wheels.
export function attachCalipers(car){
  const source=car.data.calipers
  if(!source)return

  const {position:p,normal:n,cuts,index,finish}=source

  const geometry=new T.BufferGeometry()

  const position=new T.BufferAttribute(
    p.slice(),3
  ).setUsage(T.DynamicDrawUsage)

  const normal=new T.BufferAttribute(
    n.slice(),3,true
  ).setUsage(T.DynamicDrawUsage)

  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  geometry.setAttribute(
    'finish',
    new T.BufferAttribute(finish,2)
  )
  geometry.setIndex(new T.BufferAttribute(index,1))

  geometry.boundingSphere=car.data.body.boundingSphere.clone()
  geometry.boundingSphere.radius+=.2

  const mesh=new T.Mesh(geometry,car.material)
  mesh.name='Verona · fixed calipers'
  car.add(mesh)

  car.material.addEventListener(
    'dispose',()=>geometry.dispose()
  )

  const pivots=car.rims.map(w=>({
    base:w.position.clone(),
    last:w.position.clone(),
    steer:0,
    camber:0
  }))

  return function updateCalipers(){
    let changed=false

    for(let i=0;i<4;i++){
      const {position:hub,rotation}=car.rims[i]
      const {base,last}=pivots[i]

      if(
        rotation.y===pivots[i].steer&&
        rotation.z===pivots[i].camber&&
        hub.equals(last)
      )continue

      changed=true
      pivots[i].steer=rotation.y
      pivots[i].camber=rotation.z
      last.copy(hub)

      const cy=Math.cos(rotation.y)
      const sy=Math.sin(rotation.y)
      const cz=Math.cos(rotation.z)
      const sz=Math.sin(rotation.z)

      const pos=position.array
      const nor=normal.array

      for(let j=cuts[i];j<cuts[i+1];j+=3){
        const x=p[j]-base.x
        const y=p[j+1]-base.y
        const z=p[j+2]-base.z

        const u=cz*x-sz*y

        pos[j]=hub.x+cy*u+sy*z
        pos[j+1]=hub.y+sz*x+cz*y
        pos[j+2]=hub.z-sy*u+cy*z

        const v=cz*n[j]-sz*n[j+1]

        nor[j]=cy*v+sy*n[j+2]
        nor[j+1]=sz*n[j]+cz*n[j+1]
        nor[j+2]=-sy*v+cy*n[j+2]
      }
    }

    if(changed){
      position.needsUpdate=true
      normal.needsUpdate=true
    }
  }
}
