import {NextResponse} from 'next/server';export function GET(){return NextResponse.json({status:'ok',engine:'PULSE deterministic recommendation engine',version:'1.0.0'})}
