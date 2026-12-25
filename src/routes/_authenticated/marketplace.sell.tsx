import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Sell } from '@/components/marketplace/Sell';
import { SITE } from '@/lib/site';
export const Route=createFileRoute('/_authenticated/marketplace/sell')({validateSearch:z.object({edit:z.string().optional()}),head:()=>({meta:[{title:`List Your Game — ${SITE.name}`},{name:'description',content:'List your Roblox game after verifying ownership.'},{property:'og:title',content:'List Your Game'},{property:'og:description',content:'Sell your Roblox game with verified ownership.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),component:()=>{const {edit}=Route.useSearch();return <Sell {...(edit?{edit}:{})}/>;}});
