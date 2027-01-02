// How much scenery a lesson scene may carry. Early lectures stay calm so children first see the idea itself;
// light, shadow and haze arrive only as the course moves on. 0 = clear daylight, 1 = adds parked objects and shadows, 2 = adds haze and vignette.
export function sceneDepth(lessonId:string):0|1|2{
 const chapter=Number(/^l(\d)/.exec(lessonId)?.[1]??"1");
 return chapter<=1?0:chapter<=3?1:2;
}
