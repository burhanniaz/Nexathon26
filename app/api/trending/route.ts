import {NextResponse} from 'next/server';import {trends} from '../../../lib/data';export function GET(){return NextResponse.json({topics:trends})}
