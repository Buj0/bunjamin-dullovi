const paths={
 ne:'M5 19L19 5M9 5H19V15',
 down:'M12 4.5V19.5M6.5 14L12 19.5L17.5 14',
 up:'M12 19.5V4.5M6.5 10L12 4.5L17.5 10',
} as const;
/** Crisp SVG arrow glyph so mobile browsers never fall back to emoji. */
export function Arrow({dir='ne',className=''}:{dir?:keyof typeof paths;className?:string}){
 return <span className={className?`arrow ${className}`:'arrow'} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[dir]}/></svg></span>;
}
