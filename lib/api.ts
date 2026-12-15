import {NextResponse} from 'next/server';export const bad=(error:string,status=400,detail?:string)=>NextResponse.json({error,detail},{status});
