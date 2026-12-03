/*! Palm Court (c) 2026. All rights reserved. */
let n=(Date.now()^439041101)>>>0||1;const a=()=>(n^=n<<13,n>>>=0,n^=n>>>17,n^=n<<5,n>>>=0,n/4294967296);export function withSceneRand(e){const t=Math.random;Math.random=a;try{return e()}finally{Math.random=t}}
