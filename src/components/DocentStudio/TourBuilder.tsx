export default function TourBuilder(
{
artworks
}:{
artworks:any[]
}){


return (

<div className="bg-white rounded-xl shadow p-6 mt-6">


<h2 className="text-xl font-bold">
Tour Guide
</h2>


{
artworks.map(
(a,index)=>(


<div
key={a.id}
className="border-b py-5"
>


<h3 className="text-lg font-bold">

STOP {index+1} —
{a.title}

</h3>


<p>
Theme:
{a.theme}
</p>


<p className="mt-2">
{a.myth}
</p>


<p className="mt-2">
🎭 Activity:
{a.activity}
</p>


<p className="mt-2 font-semibold">
🎯 {a.takeaway}
</p>


</div>


))
}


</div>

)

}