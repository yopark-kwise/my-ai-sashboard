"use client";

import { artworks } from "@/lib/docent/artworks";


export default function ArtworkSearch(
{
onAdd
}:{
onAdd:(id:string)=>void
}){


return (

<div className="bg-white rounded-xl shadow p-6 mt-6">


<h2 className="text-xl font-bold">
Select NCMA Artwork
</h2>


<div className="grid md:grid-cols-2 gap-4 mt-4">


{
artworks.map(a=>(

<div
key={a.id}
className="border rounded-lg p-4"
>


<h3 className="font-bold">
{a.title}
</h3>


<p className="text-sm text-gray-600">
{a.artist}
</p>


<button

onClick={()=>onAdd(a.id)}

className="mt-3 px-4 py-2 bg-blue-600 text-white rounded"

>
Add Stop
</button>


</div>

))
}


</div>


</div>

);

}