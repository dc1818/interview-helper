// Checks a learner's TypeScript with the real compiler. The compiler is passed in, so tests can run this in Node too.
const cdn='https://cdn.jsdelivr.net/npm/typescript@5.9.3/lib/';
export const compilerFile=[cdn+'typescript.js','sha384-Yg0BGB+SQCw1lz4F661kuVHS51P4j4dWPI8RCyS0Q2QEsFz+7dpr8bpy8trhXITY'];
/** What the language itself offers: arrays, promises, maps and so on. */
export const libraryFiles=[['lib.es5.d.ts','jjtYlYNVC30XP2t15tyIgjhnBbSwP2dWZB+U4IKtdnDZr6sCYkpSANe6C2/gIBpn'],['lib.es2015.core.d.ts','9e2+qAMa7JlgEIQE+UcAm8uQDGeR4iFCz0SZ4NnXoLRC23nrtPpDJRXIhW8bdmkX'],['lib.es2015.collection.d.ts','IfssQTYhd/9wu0mSZb+bjD1NEl8NTr5NCDX4BQr7SZBhqFOqykFphOMA4gfBwyMJ'],['lib.es2015.iterable.d.ts','rN2AGbyNFeOrXyOKE7xUAmEJ9Opthl89r2QhGECOmW9qTJzi8L3at/1cDcE+n+dC'],['lib.es2015.symbol.d.ts','CAJSsMQH663K5dtzw9moRclUg/3ieop8Q7QLKNEwW+dGFJw5WgEwW+oxJ+vEuvzs'],['lib.es2015.symbol.wellknown.d.ts','eJsLRTxadM8KHEr4QDciw9Ibl6j2iw3vFKpFC/3CI6bkajV2YJaB51m2Vu7EfByO'],['lib.es2015.promise.d.ts','BV4uls1mwnQandGskBu7Mj6TPDT2zCxBW2KklNqmPcMkznTu6CMh3UfH+/3eP9x5'],['lib.es2015.generator.d.ts','Ki0lxxM6Uf/lSVqBO8gf6a21q+MJXMB+EYAbouYwA9JjQRsb9+aRN7RYKk2FMEes'],['lib.es2016.array.include.d.ts','C9sY4LFoJSjZp9i6yEyiJd54lAJ3RLNfdk0ehmdFmJHKVlXILkGWz/gKFoCh57MV'],['lib.es2017.object.d.ts','JCp3O/EqiWVTWOfe/UnlVSguUeny1CGiSCSoWS0pwEWF5H8XaXZ+9OInaKklKzln']].map(([file,hash])=>[cdn+file,'sha384-'+hash]);
const world=`declare const console: { log(...values: unknown[]): void };
declare namespace JSX { interface Element { readonly __element: true } interface ElementChildrenAttribute { children: {} } interface IntrinsicElements { [name: string]: any } }
interface HTMLInputElement { value: string; checked: boolean }
declare module 'react' {
  export type ReactNode = JSX.Element | string | number | boolean | null | undefined | ReactNode[];
  export interface ChangeEvent<T> { target: { value: string; checked: boolean } }
  export function useState<T>(start: T | (() => T)): [T, (next: T | ((old: T) => T)) => void];
}
`;
/** files: name to text. Returns the messages for main, each with its position. */
function diagnose(ts,libraries,name,text,cache){
  const files={'world.d.ts':world,...libraries,[name]:text};
  const options={strict:true,noLib:true,target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext,moduleDetection:ts.ModuleDetectionKind.Force,moduleResolution:ts.ModuleResolutionKind.Bundler,jsx:ts.JsxEmit.Preserve,noEmit:true,types:[]};
  const host={getSourceFile:(f,v)=>files[f]===undefined?undefined:f===name?ts.createSourceFile(f,text,v,true):cache[f]??=ts.createSourceFile(f,files[f],v,true),getDefaultLibFileName:()=>'lib.es5.d.ts',writeFile(){},getCurrentDirectory:()=>'',getCanonicalFileName:f=>f,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n',fileExists:f=>f in files,readFile:f=>files[f]};
  const program=ts.createProgram(Object.keys(files),options,host),main=program.getSourceFile(name);
  return[...program.getSyntacticDiagnostics(main),...program.getSemanticDiagnostics(main)].map(d=>({at:d.start??0,line:main.getLineAndCharacterOfPosition(d.start??0).line+1,text:ts.flattenDiagnosticMessageText(d.messageText,'\n').split('\n')[0]}));
}
/** Results in the order of the checks. A check with "try" adds that code and asks the compiler; the others are left for running. */
export function checkTypes(ts,libraries,name,code,checks,cache={}){
  const own=diagnose(ts,libraries,name,code,cache),mine=own[0]&&`TypeScript says, in line ${own[0].line}: ${own[0].text}`;
  const results=checks.map(c=>{
    if(c.clean)return{ok:!own.length,got:mine||'no errors'};
    if(c.noAny){const any=/\bany\b|\bas\s+(?!const\b)|@ts-/.test(code.replace(/\/\/(?! *@ts).*$/gm,''));return{ok:!any,got:any?'any, as, or a comment that switches checking off':'none of these'}}
    if(!c.try)return null;
    if(own.length)return{ok:false,got:'not tried, because your own code has a type error'};
    const errors=diagnose(ts,libraries,name,code+'\n'+c.try,cache),got=errors.length?'rejected':'accepted';
    return{ok:got===c.want,got:got==='rejected'&&c.want==='accepted'?'rejected: '+errors[0].text:got};
  });
  const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.Preserve}}).outputText.replace(/^export \{\};$/m,'').replace(/^export /gm,'');
  return{results,js,error:mine};
}
