import type { Metadata } from 'next'; import './globals.css';
export const metadata: Metadata={title:'PULSE — Adaptive Intelligence Feed',description:'Your interests. Your algorithm. Your feed.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
