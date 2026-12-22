export const forcedReduced=new URLSearchParams(window.location.search).get('motion')==='off';
export const reduceMotion=()=>forcedReduced||window.matchMedia('(prefers-reduced-motion: reduce)').matches;
